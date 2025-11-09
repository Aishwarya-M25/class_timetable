const express = require('express');
const router = express.Router();
const { authMiddleware, facultyAuth } = require('../middleware/auth');
const LeaveRequest = require('../models/LeaveRequest');
const Faculty = require('../models/Faculty');

router.use(authMiddleware, facultyAuth);

// Get faculty profile
router.get('/profile', async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.user.id)
      .populate('assignedCourses')
      .populate('assignedLabs')
      .select('-password');
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Submit leave request
router.post('/leave-request', async (req, res) => {
  try {
    const { date, reason } = req.body;
    
    const leaveRequest = new LeaveRequest({
      faculty: req.user.id,
      date,
      reason
    });
    
    await leaveRequest.save();
    res.json({ message: 'Leave request submitted', leaveRequest });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get my leave requests
router.get('/leave-requests', async (req, res) => {
  try {
    const requests = await LeaveRequest.find({ faculty: req.user.id });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
