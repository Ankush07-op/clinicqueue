import express from 'express';
import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import Patient from '../models/Patient.js';

const router = express.Router();

// Fallback in-memory array when MongoDB connection is unavailable
let inMemoryAppointments = [];

// 1. POST: Create a new appointment request (Patient side)
router.post('/', async (req, res) => {
  try {
    const { userId, userEmail, patientName, patientMobile, doctorType, symptoms } = req.body;

    if (!userId || !patientName || !patientMobile || !doctorType) {
      return res.status(400).json({ message: 'Required fields are missing' });
    }

    // If database is not connected, fallback to local in-memory array
    if (mongoose.connection.readyState !== 1) {
      console.log('⚠️ MongoDB disconnected. Storing appointment in local memory.');
      const mockAppointment = {
        _id: 'appt_' + Date.now() + Math.random().toString(36).substr(2, 4),
        userId, userEmail, patientName, patientMobile, doctorType,
        symptoms: symptoms || '',
        status: 'pending',
        rejectionReason: '',
        seenByPatient: false,
        assignedToken: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      inMemoryAppointments.push(mockAppointment);
      return res.status(201).json(mockAppointment);
    }

    const newAppointment = new Appointment({
      userId, userEmail, patientName, patientMobile, doctorType,
      symptoms: symptoms || ''
    });
    const saved = await newAppointment.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create appointment', error: error.message });
  }
});

// 2. GET: Fetch all appointments (Admin side - gets all, Patient side - filtered by query param)
router.get('/', async (req, res) => {
  try {
    const { userId, status } = req.query;

    if (mongoose.connection.readyState !== 1) {
      let results = [...inMemoryAppointments];
      if (userId) results = results.filter(a => a.userId === userId);
      if (status) results = results.filter(a => a.status === status);
      return res.status(200).json(results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    }

    let query = {};
    if (userId) query.userId = userId;
    if (status) query.status = status;

    const appointments = await Appointment.find(query).sort({ createdAt: -1 });
    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
  }
});

// 3. PUT: Approve an appointment (Admin side)
router.put('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;

    // If database is not connected, fallback to local in-memory
    if (mongoose.connection.readyState !== 1) {
      const appt = inMemoryAppointments.find(a => a._id === id);
      if (!appt) return res.status(404).json({ message: 'Appointment not found' });
      
      appt.status = 'approved';
      appt.seenByPatient = false;
      appt.updatedAt = new Date().toISOString();

      // Also add to in-memory patient queue (import not needed, handled by patientRoutes in-memory)
      // We return the appointment; the frontend will also call addPatient
      return res.status(200).json(appt);
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    appointment.status = 'approved';
    appointment.seenByPatient = false;

    // Auto-add patient to the active queue
    const lastPatient = await Patient.findOne().sort({ checkInTime: -1 });
    const nextToken = lastPatient && lastPatient.token ? lastPatient.token + 1 : 1;

    const newPatient = new Patient({
      name: appointment.patientName,
      phone: appointment.patientMobile,
      encounterType: appointment.doctorType,
      complaint: appointment.symptoms || appointment.doctorType,
      token: nextToken
    });
    const savedPatient = await newPatient.save();
    appointment.assignedToken = nextToken;

    const savedAppt = await appointment.save();
    res.status(200).json({ appointment: savedAppt, patient: savedPatient });
  } catch (error) {
    res.status(500).json({ message: 'Failed to approve appointment', error: error.message });
  }
});

// 4. PUT: Reject an appointment (Admin side)
router.put('/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (mongoose.connection.readyState !== 1) {
      const appt = inMemoryAppointments.find(a => a._id === id);
      if (!appt) return res.status(404).json({ message: 'Appointment not found' });
      
      appt.status = 'rejected';
      appt.rejectionReason = reason || 'No reason provided';
      appt.seenByPatient = false;
      appt.updatedAt = new Date().toISOString();
      return res.status(200).json(appt);
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    appointment.status = 'rejected';
    appointment.rejectionReason = reason || 'No reason provided';
    appointment.seenByPatient = false;

    const saved = await appointment.save();
    res.status(200).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Failed to reject appointment', error: error.message });
  }
});

// 5. PUT: Mark notification as seen by patient
router.put('/:id/mark-seen', async (req, res) => {
  try {
    const { id } = req.params;

    if (mongoose.connection.readyState !== 1) {
      const appt = inMemoryAppointments.find(a => a._id === id);
      if (!appt) return res.status(404).json({ message: 'Appointment not found' });
      appt.seenByPatient = true;
      return res.status(200).json(appt);
    }

    const appointment = await Appointment.findByIdAndUpdate(id, { seenByPatient: true }, { new: true });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.status(200).json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Failed to mark as seen', error: error.message });
  }
});

export default router;
