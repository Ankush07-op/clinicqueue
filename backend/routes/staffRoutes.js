import express from 'express';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import Staff from '../models/Staff.js';

const router = express.Router();

// Default pre-seeded clinic staff members
const DEFAULT_STAFF = [
  {
    name: 'Nurse Sunita Sharma',
    role: 'Head Nurse',
    status: 'Offline',
    todayHours: 0,
    monthlyHours: 138.5,
    checkInTime: null
  },
  {
    name: 'Rahul Verma',
    role: 'Clinic Assistant',
    status: 'Offline',
    todayHours: 0,
    monthlyHours: 144.0,
    checkInTime: null
  },
  {
    name: 'Dr. Vivek Sharma',
    role: 'General Physician',
    status: 'Offline',
    todayHours: 0,
    monthlyHours: 160.0,
    checkInTime: null
  }
];

// File persistence for fallback mode
const fallbackFilePath = path.resolve('data', 'staff_fallback.json');

const loadFallbackStaff = () => {
  try {
    if (fs.existsSync(fallbackFilePath)) {
      const data = fs.readFileSync(fallbackFilePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed to load fallback staff file:', err.message);
  }
  
  // Seed default staff if file doesn't exist
  const seeded = DEFAULT_STAFF.map((s, idx) => ({ ...s, _id: 'staff_seed_' + idx }));
  saveFallbackStaff(seeded);
  return seeded;
};

const saveFallbackStaff = (staff) => {
  try {
    const dir = path.dirname(fallbackFilePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fallbackFilePath, JSON.stringify(staff, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save fallback staff file:', err.message);
  }
};

// 1. GET: Fetch all staff
router.get('/', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const staff = loadFallbackStaff();
      return res.status(200).json(staff);
    }

    let staff = await Staff.find();
    if (staff.length === 0) {
      // Seed default staff to DB on empty
      staff = await Staff.insertMany(DEFAULT_STAFF);
    }
    res.status(200).json(staff);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching staff members', error: error.message });
  }
});

// 2. POST: Add a new staff member
router.post('/', async (req, res) => {
  try {
    const { name, role, todayHours, monthlyHours, status, checkInTime } = req.body;
    if (!name || !role) {
      return res.status(400).json({ message: 'Name and Role are required' });
    }

    if (mongoose.connection.readyState !== 1) {
      const staff = loadFallbackStaff();
      const newMember = {
        _id: 'staff_' + Date.now() + Math.random().toString(36).substr(2, 4),
        name,
        role,
        status: status || 'Offline',
        todayHours: todayHours || 0,
        monthlyHours: monthlyHours || 0,
        checkInTime: checkInTime || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      staff.push(newMember);
      saveFallbackStaff(staff);
      return res.status(201).json(newMember);
    }

    const newStaff = new Staff({
      name,
      role,
      status: status || 'Offline',
      todayHours: todayHours || 0,
      monthlyHours: monthlyHours || 0,
      checkInTime: checkInTime || null
    });
    const saved = await newStaff.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating staff member', error: error.message });
  }
});

// 3. PUT: Update staff member details
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (mongoose.connection.readyState !== 1) {
      const staff = loadFallbackStaff();
      const member = staff.find(s => s._id === id);
      if (!member) return res.status(404).json({ message: 'Staff member not found' });

      Object.assign(member, updateData, { updatedAt: new Date().toISOString() });
      saveFallbackStaff(staff);
      return res.status(200).json(member);
    }

    const updated = await Staff.findByIdAndUpdate(id, updateData, { new: true });
    if (!updated) return res.status(404).json({ message: 'Staff member not found' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating staff member', error: error.message });
  }
});

// 4. DELETE: Remove staff member
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (mongoose.connection.readyState !== 1) {
      const staff = loadFallbackStaff();
      const filtered = staff.filter(s => s._id !== id);
      saveFallbackStaff(filtered);
      return res.status(200).json({ message: 'Staff member removed successfully' });
    }

    const deleted = await Staff.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Staff member not found' });
    res.status(200).json({ message: 'Staff member removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting staff member', error: error.message });
  }
});

export default router;
