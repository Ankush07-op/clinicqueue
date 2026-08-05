import mongoose from 'mongoose';

// 1. Define the Schema (The Blueprint)
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  mobile: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['patient', 'admin', 'doctor'],
    default: 'patient'
  },
  specialty: {
    type: String,
    default: ''
  },
  profilePicture: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// 2. Export the Model so we can use it to talk to the database
export default mongoose.model('User', userSchema);
