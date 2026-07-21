import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['Online', 'Offline', 'On Break'],
    default: 'Offline' 
  },
  todayHours: { 
    type: Number, 
    default: 0 
  },
  monthlyHours: { 
    type: Number, 
    default: 0 
  },
  checkInTime: { 
    type: Date, 
    default: null
  }
}, {
  timestamps: true
});

export default mongoose.model('Staff', staffSchema);
