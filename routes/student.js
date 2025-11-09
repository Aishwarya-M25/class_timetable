const express = require('express');
const router = express.Router();
const { authMiddleware, studentAuth } = require('../middleware/auth');
const Student = require('../models/Student');

router.use(authMiddleware, studentAuth);

// Get student profile
router.get('/profile', async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select('-password');
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
