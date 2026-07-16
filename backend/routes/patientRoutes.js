import express from 'express';
import mongoose from 'mongoose';
import Patient from '../models/Patient.js';

const router = express.Router();

// Fallback in-memory array when MongoDB connection is unavailable
let inMemoryPatients = [];

// 1. GET: Fetch all active patients (Waiting or In Progress)
router.get('/', async (req, res) => {
  try {
    // If database is not connected, fallback to local in-memory array
    if (mongoose.connection.readyState !== 1) {
      console.log('⚠️ MongoDB disconnected. Serving patient queue from local memory.');
      const activePatients = inMemoryPatients.sort(
        (a, b) => new Date(a.checkInTime) - new Date(b.checkInTime)
      );
      return res.status(200).json(activePatients);
    }

    // Find all patients, sort them by checkInTime (oldest first)
    const patients = await Patient.find().sort({ checkInTime: 1 });
    res.status(200).json(patients);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching patients', error: error.message });
  }
});

// 2. POST: Add a new patient to the queue (Check-In)
router.post('/', async (req, res) => {
  try {
    const { name, phone, encounterType, complaint } = req.body;
    
    // If database is not connected, fallback to local in-memory array
    if (mongoose.connection.readyState !== 1) {
      console.log('⚠️ MongoDB disconnected. Adding patient to local memory.');
      const lastMockPatient = inMemoryPatients[inMemoryPatients.length - 1];
      const nextToken = lastMockPatient && lastMockPatient.token ? lastMockPatient.token + 1 : 1;
      
      const mockPatient = {
        _id: 'mock_' + Date.now() + Math.random().toString(36).substr(2, 4),
        name,
        phone,
        encounterType,
        complaint,
        token: nextToken,
        status: 'Waiting',
        checkInTime: new Date().toISOString()
      };
      inMemoryPatients.push(mockPatient);
      return res.status(201).json(mockPatient);
    }

    // Get the latest patient in the DB to determine the next token
    const lastPatient = await Patient.findOne().sort({ checkInTime: -1 });
    const nextToken = lastPatient && lastPatient.token ? lastPatient.token + 1 : 1;

    // Create a new patient document in MongoDB
    const newPatient = new Patient({ name, phone, encounterType, complaint, token: nextToken });
    const savedPatient = await newPatient.save();
    
    res.status(201).json(savedPatient);
  } catch (error) {
    res.status(400).json({ message: 'Error adding patient', error: error.message });
  }
});

// 3. PUT: Update a patient's status (Dashboard actions)
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // If database is not connected, fallback to local in-memory array
    if (mongoose.connection.readyState !== 1) {
      console.log(`⚠️ MongoDB disconnected. Updating status to '${status}' in local memory.`);
      const patient = inMemoryPatients.find(p => p._id === id);
      if (!patient) {
        return res.status(404).json({ message: 'Patient not found in memory' });
      }
      patient.status = status;
      return res.status(200).json(patient);
    }

    // Find the patient by ID and update their status
    const updatedPatient = await Patient.findByIdAndUpdate(
      id, 
      { status }, 
      { new: true } // Returns the updated document instead of the old one
    );

    if (!updatedPatient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.status(200).json(updatedPatient);
  } catch (error) {
    res.status(400).json({ message: 'Error updating status', error: error.message });
  }
});

export default router;