import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import patientRoutes from './routes/patientRoutes.js'; // <-- Import our new routes
import authRoutes from './routes/authRoutes.js'; // <-- Import auth routes
import appointmentRoutes from './routes/appointmentRoutes.js'; // <-- Import appointment routes
import staffRoutes from './routes/staffRoutes.js'; // <-- Import staff routes

// 1. Copy Logo Utility to Frontend Public folder on start
try {
  const src = 'C:\\Users\\pande\\.gemini\\antigravity-ide\\brain\\f4209ac4-4f35-4591-97f2-18976fde4ddb\\media__1784380640836.png';
  const dest = 'd:\\Projects\\clinicqueue\\frontend\\public\\logo.png';
  
  // Ensure public folder exists
  const publicDir = 'd:\\Projects\\clinicqueue\\frontend\\public';
  if (!fs.existsSync(publicDir)){
    fs.mkdirSync(publicDir, { recursive: true });
  }

  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log('✅ Logo successfully copied to frontend public assets!');
  } else {
    console.log('⚠️ Source logo image not found on path:', src);
  }
} catch (err) {
  console.error('❌ Failed to copy logo during backend boot:', err.message);
}

// Load environment variables
dotenv.config();

const app = express();

// 2. Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// 3. Connect to MongoDB
const mongoURI = process.env.MONGODB_URI && !process.env.MONGODB_URI.includes('<db_password>')
  ? process.env.MONGODB_URI
  : 'mongodb://127.0.0.1:27017/clinicqueue';

console.log(`Attempting to connect to: ${mongoURI.includes('@') ? 'MongoDB Atlas Cloud Database' : 'Local MongoDB'}`);

mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 })
  .then(() => console.log('✅ Connected to MongoDB successfully!'))
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('💡 Tip: Make sure to replace <db_password> in your backend/.env with your actual password, or start a local MongoDB server on port 27017.');
  });

// 4. API Routes
// This tells Express: "Any request that starts with /api/patients should be handled by patientRoutes.js"
app.use('/api/patients', patientRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/staff', staffRoutes);

// 5. Basic fallback route
app.get('/', (req, res) => {
  res.send('ClinicQueue API is running securely!');
});

// 6. Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running live on http://localhost:${PORT}`);
});