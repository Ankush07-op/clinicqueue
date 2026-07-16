import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import patientRoutes from './routes/patientRoutes.js'; // <-- Import our new routes

// 1. Load environment variables
dotenv.config();

const app = express();

// 2. Middleware
app.use(cors());
app.use(express.json());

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

// 5. Basic fallback route
app.get('/', (req, res) => {
  res.send('ClinicQueue API is running securely!');
});

// 6. Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running live on http://localhost:${PORT}`);
});