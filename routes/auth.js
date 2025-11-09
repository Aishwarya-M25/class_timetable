const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');

// System Login
router.post('/system-login', (req, res) => {
  const { username, password } = req.body;
  
  if (username === process.env.SYSTEM_USERNAME && password === process.env.SYSTEM_PASSWORD) {
    return res.json({ success: true, message: 'System access granted' });
  }
  
  res.status(401).json({ success: false, message: 'Invalid system credentials' });
});

// Admin Register
router.post('/admin/register', async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;
    
    let admin = await Admin.findOne({ $or: [{ email }, { username }] });
    if (admin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    admin = new Admin({
      username,
      email,
      password: hashedPassword,
      fullName
    });
    
    await admin.save();
    
    const token = jwt.sign(
      { id: admin._id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ token, user: { id: admin._id, username: admin.username, role: 'admin' } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: admin._id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ token, user: { id: admin._id, username: admin.username, role: 'admin' } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Faculty Register
router.post('/faculty/register', async (req, res) => {
  try {
    const { username, email, password, fullName, department, phone } = req.body;
    
    let faculty = await Faculty.findOne({ $or: [{ email }, { username }] });
    if (faculty) {
      return res.status(400).json({ message: 'Faculty already exists' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    faculty = new Faculty({
      username,
      email,
      password: hashedPassword,
      fullName,
      department,
      phone
    });
    
    await faculty.save();
    
    const token = jwt.sign(
      { id: faculty._id, role: 'faculty' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ token, user: { id: faculty._id, username: faculty.username, role: 'faculty' } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Faculty Login
router.post('/faculty/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const faculty = await Faculty.findOne({ username });
    if (!faculty) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, faculty.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: faculty._id, role: 'faculty' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ token, user: { id: faculty._id, username: faculty.username, role: 'faculty' } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Student Register
router.post('/student/register', async (req, res) => {
  try {
    const { username, email, password, fullName, usn, semester, section } = req.body;
    
    let student = await Student.findOne({ $or: [{ email }, { username }, { usn }] });
    if (student) {
      return res.status(400).json({ message: 'Student already exists' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    student = new Student({
      username,
      email,
      password: hashedPassword,
      fullName,
      usn,
      semester,
      section
    });
    
    await student.save();
    
    const token = jwt.sign(
      { id: student._id, role: 'student' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ token, user: { id: student._id, username: student.username, role: 'student' } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Student Login
router.post('/student/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const student = await Student.findOne({ username });
    if (!student) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: student._id, role: 'student' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ token, user: { id: student._id, username: student.username, role: 'student' } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
