import mongoose from 'mongoose';

// 1. Define the Schema (The Blueprint)
const patientSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  phone: { 
    type: String, 
    required: true 
  },
  encounterType: { 
    type: String, 
    required: true 
  },
  complaint: { 
    type: String, 
    required: true 
  },
  token: {
    type: Number,
    required: true
  },
  status: { 
    type: String, 
    // Enum ensures the status can ONLY be one of these three exact words
    enum: ['Waiting', 'In Progress', 'Completed'], 
    default: 'Waiting' 
  },
  checkInTime: { 
    type: Date, 
    default: Date.now // Automatically stamps the exact time they are added
  }
});

// 2. Export the Model so we can use it to talk to the database
export default mongoose.model('Patient', patientSchema);