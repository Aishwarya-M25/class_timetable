const express = require('express');
const router = express.Router();
const { authMiddleware, adminAuth } = require('../middleware/auth');
const Course = require('../models/Course');
const LabCourse = require('../models/LabCourse');
const Faculty = require('../models/Faculty');
const Room = require('../models/Room');
const SemesterConfig = require('../models/SemesterConfig');
const LeaveRequest = require('../models/LeaveRequest');

router.use(authMiddleware, adminAuth);

// Semester Configuration
router.post('/semester-config', async (req, res) => {
  try {
    const { semester, totalStudents, sections, startTime, endTime } = req.body;
    
    let config = await SemesterConfig.findOne({ semester });
    if (config) {
      config.totalStudents = totalStudents;
      config.sections = sections;
      config.startTime = startTime;
      config.endTime = endTime;
      await config.save();
    } else {
      config = new SemesterConfig({
        semester,
        totalStudents,
        sections,
        startTime,
        endTime
      });
      await config.save();
    }
    
    res.json({ message: 'Semester configuration saved', config });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/semester-config/:semester', async (req, res) => {
  try {
    const config = await SemesterConfig.findOne({ semester: req.params.semester });
    res.json(config);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/all-semesters', async (req, res) => {
  try {
    const semesters = await SemesterConfig.find().select('semester');
    res.json(semesters);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Course Management
router.post('/courses', async (req, res) => {
  try {
    const { courseCode, courseName, hoursPerWeek, semester, facultyId } = req.body;
    
    const course = new Course({
      courseCode,
      courseName,
      hoursPerWeek,
      semester,
      faculty: facultyId || null
    });
    
    await course.save();
    
    if (facultyId) {
      await Faculty.findByIdAndUpdate(facultyId, {
        $push: { assignedCourses: course._id }
      });
    }
    
    res.json({ message: 'Course added successfully', course });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/courses/:semester', async (req, res) => {
  try {
    const courses = await Course.find({ semester: req.params.semester }).populate('faculty');
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/courses/:id', async (req, res) => {
  try {
    const { courseCode, courseName, hoursPerWeek, semester, facultyId } = req.body;
    const course = await Course.findById(req.params.id);
    
    if (course.faculty && course.faculty.toString() !== facultyId) {
      await Faculty.findByIdAndUpdate(course.faculty, {
        $pull: { assignedCourses: course._id }
      });
    }
    
    course.courseCode = courseCode;
    course.courseName = courseName;
    course.hoursPerWeek = hoursPerWeek;
    course.semester = semester;
    course.faculty = facultyId || null;
    
    await course.save();
    
    if (facultyId && course.faculty.toString() !== facultyId) {
      await Faculty.findByIdAndUpdate(facultyId, {
        $addToSet: { assignedCourses: course._id }
      });
    }
    
    res.json({ message: 'Course updated successfully', course });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.delete('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (course.faculty) {
      await Faculty.findByIdAndUpdate(course.faculty, {
        $pull: { assignedCourses: course._id }
      });
    }
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Lab Course Management
router.post('/lab-courses', async (req, res) => {
  try {
    const { labCode, labName, hoursPerSession, hoursPerWeek, semester, facultyId } = req.body;
    
    const labCourse = new LabCourse({
      labCode,
      labName,
      hoursPerSession,
      hoursPerWeek,
      semester,
      faculty: facultyId || null
    });
    
    await labCourse.save();
    
    if (facultyId) {
      await Faculty.findByIdAndUpdate(facultyId, {
        $push: { assignedLabs: labCourse._id }
      });
    }
    
    res.json({ message: 'Lab course added successfully', labCourse });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/lab-courses/:semester', async (req, res) => {
  try {
    const labCourses = await LabCourse.find({ semester: req.params.semester }).populate('faculty');
    res.json(labCourses);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/lab-courses/:id', async (req, res) => {
  try {
    const { labCode, labName, hoursPerSession, hoursPerWeek, semester, facultyId } = req.body;
    const labCourse = await LabCourse.findById(req.params.id);
    
    if (labCourse.faculty && labCourse.faculty.toString() !== facultyId) {
      await Faculty.findByIdAndUpdate(labCourse.faculty, {
        $pull: { assignedLabs: labCourse._id }
      });
    }
    
    labCourse.labCode = labCode;
    labCourse.labName = labName;
    labCourse.hoursPerSession = hoursPerSession;
    labCourse.hoursPerWeek = hoursPerWeek;
    labCourse.semester = semester;
    labCourse.faculty = facultyId || null;
    
    await labCourse.save();
    
    if (facultyId && labCourse.faculty.toString() !== facultyId) {
      await Faculty.findByIdAndUpdate(facultyId, {
        $addToSet: { assignedLabs: labCourse._id }
      });
    }
    
    res.json({ message: 'Lab course updated successfully', labCourse });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.delete('/lab-courses/:id', async (req, res) => {
  try {
    const labCourse = await LabCourse.findById(req.params.id);
    if (labCourse.faculty) {
      await Faculty.findByIdAndUpdate(labCourse.faculty, {
        $pull: { assignedLabs: labCourse._id }
      });
    }
    await LabCourse.findByIdAndDelete(req.params.id);
    res.json({ message: 'Lab course deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Faculty Management
router.get('/faculty', async (req, res) => {
  try {
    const faculty = await Faculty.find()
      .populate('assignedCourses')
      .populate('assignedLabs')
      .select('-password');
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/faculty/:id/assign-course', async (req, res) => {
  try {
    const { courseId } = req.body;
    
    await Faculty.findByIdAndUpdate(req.params.id, {
      $addToSet: { assignedCourses: courseId }
    });
    
    await Course.findByIdAndUpdate(courseId, {
      faculty: req.params.id
    });
    
    res.json({ message: 'Course assigned to faculty' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/faculty/:id/assign-lab', async (req, res) => {
  try {
    const { labId } = req.body;
    
    await Faculty.findByIdAndUpdate(req.params.id, {
      $addToSet: { assignedLabs: labId }
    });
    
    await LabCourse.findByIdAndUpdate(labId, {
      faculty: req.params.id
    });
    
    res.json({ message: 'Lab assigned to faculty' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.delete('/faculty/:id', async (req, res) => {
  try {
    await Course.updateMany(
      { faculty: req.params.id },
      { $unset: { faculty: "" } }
    );
    await LabCourse.updateMany(
      { faculty: req.params.id },
      { $unset: { faculty: "" } }
    );
    await Faculty.findByIdAndDelete(req.params.id);
    res.json({ message: 'Faculty deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Room Management
router.post('/rooms', async (req, res) => {
  try {
    const { roomNumber, roomType, capacity, semester } = req.body;
    
    const room = new Room({
      roomNumber,
      roomType,
      capacity,
      semester
    });
    
    await room.save();
    res.json({ message: 'Room added successfully', room });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/rooms/:semester', async (req, res) => {
  try {
    const rooms = await Room.find({ semester: req.params.semester });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/rooms/:id', async (req, res) => {
  try {
    const { roomNumber, roomType, capacity, semester } = req.body;
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { roomNumber, roomType, capacity, semester },
      { new: true }
    );
    res.json({ message: 'Room updated successfully', room });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.delete('/rooms/:id', async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Room deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Leave Requests
router.get('/leave-requests', async (req, res) => {
  try {
    const requests = await LeaveRequest.find().populate('faculty', 'fullName email');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/leave-requests/:id', async (req, res) => {
  try {
    const { status } = req.body;
    await LeaveRequest.findByIdAndUpdate(req.params.id, { status });
    res.json({ message: 'Leave request updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
