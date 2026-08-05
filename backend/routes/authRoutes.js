import express from 'express';
import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';

const router = express.Router();

// Fallback in-memory users array when MongoDB is disconnected
let inMemoryUsers = [
  // Setup a default admin account for fallback demo testing
  {
    _id: 'mock_admin_1',
    id: 'mock_admin_1',
    name: 'Clinic Admin',
    email: 'admin@clinic.com',
    mobile: '9999999999',
    password: crypto.createHash('sha256').update('admin123').digest('hex'),
    role: 'admin',
    specialty: '',
    profilePicture: '',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'mock_doc_sharma',
    id: 'mock_doc_sharma',
    name: 'Dr. Sharma',
    email: 'sharma@clinic.com',
    mobile: '9876543210',
    password: crypto.createHash('sha256').update('sharma123').digest('hex'),
    role: 'doctor',
    specialty: 'Dr. Sharma - General',
    profilePicture: '',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'mock_doc_patel',
    id: 'mock_doc_patel',
    name: 'Dr. Patel',
    email: 'patel@clinic.com',
    mobile: '9876543211',
    password: crypto.createHash('sha256').update('patel123').digest('hex'),
    role: 'doctor',
    specialty: 'Dr. Patel - Cardio',
    profilePicture: '',
    createdAt: new Date().toISOString()
  }
];

// Helper to hash passwords
const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

// 1. POST: Register a new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, mobile, password, role, specialty } = req.body;

    if (!name || !email || !mobile || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const hashedPassword = hashPassword(password);
    
    let userRole = 'patient';
    if (role === 'admin') userRole = 'admin';
    if (role === 'doctor') userRole = 'doctor';

    // FALLBACK: If database is offline, handle in memory
    if (mongoose.connection.readyState !== 1) {
      console.log('⚠️ MongoDB disconnected. Registering user in local memory.');
      const userExists = inMemoryUsers.some(u => u.email === normalizedEmail);
      if (userExists) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      const mockUser = {
        _id: 'mock_user_' + Date.now(),
        id: 'mock_user_' + Date.now(),
        name,
        email: normalizedEmail,
        mobile,
        password: hashedPassword,
        role: userRole,
        specialty: userRole === 'doctor' ? specialty : '',
        profilePicture: '',
        createdAt: new Date().toISOString()
      };
      inMemoryUsers.push(mockUser);
      return res.status(201).json({ 
        message: 'Registration successful (Offline Mode)', 
        user: { id: mockUser._id, name: mockUser.name, email: mockUser.email, role: mockUser.role, mobile: mockUser.mobile, specialty: mockUser.specialty || '', profilePicture: '' }
      });
    }

    // ONLINE MODE: Check DB
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const newUser = new User({
      name,
      email: normalizedEmail,
      mobile,
      password: hashedPassword,
      role: userRole,
      specialty: userRole === 'doctor' ? specialty : '',
      profilePicture: ''
    });

    const savedUser = await newUser.save();
    res.status(201).json({
      message: 'Registration successful',
      user: { id: savedUser._id, name: savedUser.name, email: savedUser.email, role: savedUser.role, mobile: savedUser.mobile, specialty: savedUser.specialty || '', profilePicture: '' }
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

// 2. POST: Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const hashedPassword = hashPassword(password);

    // FALLBACK: If database is offline, handle in memory
    if (mongoose.connection.readyState !== 1) {
      console.log('⚠️ MongoDB disconnected. Authenticating user from local memory.');
      const user = inMemoryUsers.find(u => u.email === normalizedEmail);
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials or account does not exist' });
      }

      if (user.password !== hashedPassword) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const mockToken = 'mock_token_' + crypto.randomBytes(16).toString('hex');
      return res.status(200).json({
        message: 'Login successful (Offline Mode)',
        token: mockToken,
        user: { id: user._id, name: user.name, email: user.email, role: user.role, mobile: user.mobile, specialty: user.specialty || '', profilePicture: user.profilePicture || '' }
      });
    }

    // ONLINE MODE: Check DB
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials or account does not exist' });
    }

    if (user.password !== hashedPassword) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = 'session_' + crypto.randomBytes(16).toString('hex');
    res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, mobile: user.mobile, specialty: user.specialty || '', profilePicture: user.profilePicture || '' }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// 3. POST: Update user profile
router.post('/update-profile', async (req, res) => {
  try {
    const { userId, name, email, mobile, currentPassword, newPassword, profilePicture } = req.body;

    if (!userId || !name || !email || !mobile) {
      return res.status(400).json({ message: 'Missing required profile fields' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // FALLBACK: Offline memory update
    if (mongoose.connection.readyState !== 1) {
      const userIndex = inMemoryUsers.findIndex(u => u._id === userId || u.id === userId);
      if (userIndex === -1) {
        return res.status(404).json({ message: 'User not found' });
      }

      const user = inMemoryUsers[userIndex];

      // If updating email, check uniqueness
      const emailTaken = inMemoryUsers.some(u => u.email === normalizedEmail && u._id !== userId && u.id !== userId);
      if (emailTaken) {
        return res.status(400).json({ message: 'Email already taken by another account' });
      }

      // Verify current password if changing password
      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ message: 'Current password is required to change password' });
        }
        if (user.password !== hashPassword(currentPassword)) {
          return res.status(400).json({ message: 'Incorrect current password' });
        }
        user.password = hashPassword(newPassword);
      }

      user.name = name;
      user.email = normalizedEmail;
      user.mobile = mobile;
      if (profilePicture !== undefined) {
        user.profilePicture = profilePicture;
      }

      return res.status(200).json({
        message: 'Profile updated successfully (Offline Mode)',
        user: { id: user._id || user.id, name: user.name, email: user.email, role: user.role, mobile: user.mobile, specialty: user.specialty || '', profilePicture: user.profilePicture || '' }
      });
    }

    // ONLINE MODE: Update MongoDB
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if email is already taken
    const existingUser = await User.findOne({ email: normalizedEmail, _id: { $ne: userId } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already taken by another account' });
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to change password' });
      }
      if (user.password !== hashPassword(currentPassword)) {
        return res.status(400).json({ message: 'Incorrect current password' });
      }
      user.password = hashPassword(newPassword);
    }

    user.name = name;
    user.email = normalizedEmail;
    user.mobile = mobile;
    if (profilePicture !== undefined) {
      user.profilePicture = profilePicture;
    }

    const savedUser = await user.save();
    res.status(200).json({
      message: 'Profile updated successfully',
      user: { id: savedUser._id, name: savedUser.name, email: savedUser.email, role: savedUser.role, mobile: savedUser.mobile, specialty: savedUser.specialty || '', profilePicture: savedUser.profilePicture || '' }
    });
  } catch (error) {
    res.status(500).json({ message: 'Profile update failed', error: error.message });
  }
});

// 4. POST: Forgot password (mock trigger)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email address is required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check DB or memory
    let userExists = false;
    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: normalizedEmail });
      userExists = !!user;
    } else {
      userExists = inMemoryUsers.some(u => u.email === normalizedEmail) || normalizedEmail === 'admin@clinic.com';
    }

    if (!userExists) {
      return res.status(404).json({ message: 'No account found with this email address' });
    }

    res.status(200).json({
      message: 'Password reset link sent successfully',
      email: normalizedEmail
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to initiate password reset', error: error.message });
  }
});

export default router;
