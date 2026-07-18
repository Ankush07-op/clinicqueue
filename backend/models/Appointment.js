import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  // The logged-in user who created this appointment
  userId: {
    type: String,
    required: true
  },
  userEmail: {
    type: String,
    required: true
  },
  // Patient details (can be different from logged-in user for family members)
  patientName: {
    type: String,
    required: true
  },
  patientMobile: {
    type: String,
    required: true
  },
  doctorType: {
    type: String,
    required: true
  },
  symptoms: {
    type: String,
    default: ''
  },
  // Lifecycle status: pending → approved / rejected
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  // Whether the patient has seen the admin's decision notification
  seenByPatient: {
    type: Boolean,
    default: false
  },
  // Token number assigned after approval (links to the active queue)
  assignedToken: {
    type: Number,
    default: null
  }
}, { timestamps: true });

export default mongoose.model('Appointment', appointmentSchema);
