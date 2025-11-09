const express = require('express');
const router = express.Router();
const { authMiddleware, adminAuth } = require('../middleware/auth');
const Timetable = require('../models/Timetable');
const Course = require('../models/Course');
const LabCourse = require('../models/LabCourse');
const Room = require('../models/Room');
const SemesterConfig = require('../models/SemesterConfig');
const Faculty = require('../models/Faculty');

// Generate Timetable (Admin only)
router.post('/generate', authMiddleware, adminAuth, async (req, res) => {
  try {
    const { semester } = req.body;
    
    if (!semester) {
      return res.status(400).json({ message: 'Semester is required' });
    }
    
    const config = await SemesterConfig.findOne({ semester });
    if (!config) {
      return res.status(400).json({ message: 'Semester configuration not found. Please configure the semester first.' });
    }
    
    const courses = await Course.find({ semester }).populate('faculty');
    const labCourses = await LabCourse.find({ semester }).populate('faculty');
    const rooms = await Room.find({ semester });
    
    if (courses.length === 0 && labCourses.length === 0) {
      return res.status(400).json({ message: 'No courses or labs found for this semester. Please add courses and labs first.' });
    }
    
    if (rooms.length === 0) {
      return res.status(400).json({ message: 'No rooms found for this semester. Please add rooms first.' });
    }
    
    const labRooms = rooms.filter(r => r.roomType === 'lab');
    const lectureRooms = rooms.filter(r => r.roomType === 'lecture');
    
    if (labCourses.length > 0 && labRooms.length === 0) {
      return res.status(400).json({ message: 'Lab courses exist but no lab rooms found. Please add lab rooms.' });
    }
    
    if (courses.length > 0 && lectureRooms.length === 0) {
      return res.status(400).json({ message: 'Theory courses exist but no lecture halls found. Please add lecture halls.' });
    }
    
    const schedule = generateSchedule(config, courses, labCourses, labRooms, lectureRooms);
    
    let timetable = await Timetable.findOne({ semester, isPublished: false });
    if (timetable) {
      timetable.schedule = schedule;
      timetable.generatedAt = new Date();
    } else {
      timetable = new Timetable({
        semester,
        schedule,
        isPublished: false
      });
    }
    
    await timetable.save();
    res.json({ message: 'Timetable generated successfully', timetable });
  } catch (err) {
    console.error('Timetable generation error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Publish Timetable
router.put('/publish/:id', authMiddleware, adminAuth, async (req, res) => {
  try {
    const timetable = await Timetable.findByIdAndUpdate(
      req.params.id,
      { isPublished: true, publishedAt: new Date() },
      { new: true }
    );
    res.json({ message: 'Timetable published successfully', timetable });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get Timetable
router.get('/:semester', authMiddleware, async (req, res) => {
  try {
    const timetable = await Timetable.findOne({ 
      semester: req.params.semester,
      isPublished: true 
    });
    res.json(timetable);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get Draft Timetable (Admin only)
router.get('/draft/:semester', authMiddleware, adminAuth, async (req, res) => {
  try {
    const timetable = await Timetable.findOne({ 
      semester: req.params.semester,
      isPublished: false 
    });
    res.json(timetable);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update Timetable Slot
router.put('/update-slot/:id', authMiddleware, adminAuth, async (req, res) => {
  try {
    const { day, time, newEntry } = req.body;
    const timetable = await Timetable.findById(req.params.id);
    
    if (!timetable.schedule[day]) {
      timetable.schedule[day] = {};
    }
    timetable.schedule[day][time] = newEntry;
    timetable.markModified('schedule');
    
    await timetable.save();
    res.json({ message: 'Timetable updated', timetable });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get Available Faculty
router.get('/available-faculty/:semester/:day/:time', authMiddleware, adminAuth, async (req, res) => {
  try {
    const { semester, day, time } = req.params;
    
    const timetable = await Timetable.findOne({ semester, isPublished: false });
    if (!timetable) {
      return res.json([]);
    }
    
    const allFaculty = await Faculty.find().select('-password');
    const busyFacultyIds = new Set();
    
    if (timetable.schedule[day] && timetable.schedule[day][time]) {
      const slots = timetable.schedule[day][time];
      Object.values(slots).forEach(slot => {
        if (slot.facultyId) {
          busyFacultyIds.add(slot.facultyId.toString());
        }
      });
    }
    
    const availableFaculty = allFaculty.filter(f => !busyFacultyIds.has(f._id.toString()));
    res.json(availableFaculty);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

function generateSchedule(config, courses, labCourses, labRooms, lectureRooms) {
  console.log('\n=== STARTING TIMETABLE GENERATION ===');
  console.log('Config:', {
    semester: config.semester,
    students: config.totalStudents,
    startTime: config.startTime,
    endTime: config.endTime
  });
  console.log('Resources:', {
    courses: courses.length,
    labs: labCourses.length,
    labRooms: labRooms.length,
    lectureRooms: lectureRooms.length
  });
  const schedule = {
    Monday: {},
    Tuesday: {},
    Wednesday: {},
    Thursday: {},
    Friday: {}
  };
  
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const startHour = parseInt(config.startTime.split(':')[0]);
  const endHour = parseInt(config.endTime.split(':')[0]);
  
  // Helper function to convert 24-hour to 12-hour format
  function formatTime(hour) {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
    return `${displayHour}:00 ${period}`;
  }
  
  // Generate time slots in 12-hour format
  const timeSlots = [];
  for (let hour = startHour; hour < endHour; hour++) {
    const startTime = formatTime(hour);
    const endTime = formatTime(hour + 1);
    timeSlots.push(`${startTime} - ${endTime}`);
  }
  
  console.log('Generated time slots:', timeSlots);
  
  // Calculate batches
  let numBatches = 1;
  if (labCourses.length > 0 && labRooms.length > 0) {
    numBatches = Math.ceil(config.totalStudents / labRooms[0].capacity);
  }
  
  const batches = [];
  for (let i = 0; i < numBatches; i++) {
    batches.push(String.fromCharCode(65 + i));
  }
  
  // Track course distribution to ensure even spread
  const courseUsageCount = {};
  courses.forEach(c => courseUsageCount[c.courseCode] = 0);
  
  const labUsagePerBatch = {};
  batches.forEach(batch => {
    labUsagePerBatch[batch] = {};
    labCourses.forEach(lab => labUsagePerBatch[batch][lab.labCode] = 0);
  });
  
  // Track faculty availability
  const facultySchedule = {};
  
  // Helper function to check faculty availability
  function isFacultyAvailable(facultyId, day, timeSlot) {
    if (!facultyId) return true;
    const key = `${day}-${timeSlot}`;
    return !facultySchedule[facultyId]?.includes(key);
  }
  
  // Helper function to mark faculty as busy
  function markFacultyBusy(facultyId, day, timeSlot) {
    if (!facultyId) return;
    if (!facultySchedule[facultyId]) facultySchedule[facultyId] = [];
    facultySchedule[facultyId].push(`${day}-${timeSlot}`);
  }
  
  // Helper to get hour from formatted time slot
  function getHourFromSlot(timeSlot) {
    // Extract hour from "9:00 AM - 10:00 AM" format
    const match = timeSlot.match(/(\d+):00 (AM|PM)/);
    if (!match) return 0;
    let hour = parseInt(match[1]);
    const period = match[2];
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    return hour;
  }
  
  // STEP 1: Mark lunch time and RESERVE lab slots
  for (let dayIdx = 0; dayIdx < days.length; dayIdx++) {
    const day = days[dayIdx];
    
    for (let slotIdx = 0; slotIdx < timeSlots.length; slotIdx++) {
      const timeSlot = timeSlots[slotIdx];
      const hour = getHourFromSlot(timeSlot);
      
      // Lunch time at 12:00 PM (45 minutes, but we mark the slot)
      if (hour === 12) {
        schedule[day][timeSlot] = { type: 'lunch', name: 'LUNCH (45 min)' };
      }
    }
  }
  
  // RESERVE lab time slots (mark as 'reserved' so theory doesn't fill them)
  const labReservations = [
    { day: 'Monday', hours: [startHour, startHour + 1] },
    { day: 'Tuesday', hours: [14, 15] },
    { day: 'Wednesday', hours: [startHour, startHour + 1] },
    { day: 'Thursday', hours: [14, 15] },
    { day: 'Friday', hours: [startHour, startHour + 1] }
  ];
  
  console.log('\n=== RESERVING LAB SLOTS ===');
  labReservations.forEach(reservation => {
    reservation.hours.forEach(hour => {
      const slot = timeSlots.find(ts => getHourFromSlot(ts) === hour);
      if (slot && !schedule[reservation.day][slot]) {
        schedule[reservation.day][slot] = { type: 'reserved', name: 'RESERVED FOR LAB' };
        console.log(`Reserved: ${reservation.day} ${slot} (hour ${hour})`);
      }
    });
  });
  
  console.log('\n=== STARTING LAB SCHEDULING ===');
  
  // STEP 2: Schedule Labs - ONE LAB PER DAY PER BATCH (2 hours each)
  // Need to schedule ALL labs for ALL batches across the week
  if (labCourses.length > 0 && labRooms.length > 0) {
    console.log(`\nScheduling ${labCourses.length} labs for ${batches.length} batches`);
    
    // Days available for labs: Mon, Tue, Wed (morning only), Thu, Fri
    const labDays = [
      { day: 'Monday', period: 'morning' },
      { day: 'Tuesday', period: 'afternoon' },
      { day: 'Wednesday', period: 'morning' },
      { day: 'Thursday', period: 'afternoon' },
      { day: 'Friday', period: 'morning' }
    ];
    
    let scheduledLabCount = 0;
    
    // Keep scheduling until all batches have all labs OR we run out of days
    // We need at least as many days as we have labs
    for (let dayIndex = 0; dayIndex < labDays.length; dayIndex++) {
      const { day, period } = labDays[dayIndex];
      console.log(`\nChecking ${day} (${period}) for lab scheduling`);
      
      // Find available 2-hour slots for this day/period
      const availableSlots = [];
      
      for (let slotIdx = 0; slotIdx < timeSlots.length - 1; slotIdx++) {
        const timeSlot1 = timeSlots[slotIdx];
        const timeSlot2 = timeSlots[slotIdx + 1];
        const hour1 = getHourFromSlot(timeSlot1);
        const hour2 = getHourFromSlot(timeSlot2);
        
        const slot1Data = schedule[day][timeSlot1];
        const slot2Data = schedule[day][timeSlot2];
        
        // Skip if filled with lunch or actual data (but allow 'reserved')
        if (slot1Data && slot1Data.type !== 'reserved') {
          console.log(`  Skipping ${timeSlot1} - already filled with ${slot1Data.type}`);
          continue;
        }
        if (slot2Data && slot2Data.type !== 'reserved') {
          console.log(`  Skipping ${timeSlot2} - already filled with ${slot2Data.type}`);
          continue;
        }
        
        // Check if consecutive hours
        if (hour2 !== hour1 + 1) continue;
        
        // Check if in correct period
        if (period === 'morning' && hour1 >= startHour && hour1 < 11) {
          availableSlots.push([timeSlot1, timeSlot2]);
        } else if (period === 'afternoon' && hour1 >= 14 && hour1 < endHour - 1) {
          availableSlots.push([timeSlot1, timeSlot2]);
        }
      }
      
      if (availableSlots.length === 0) {
        console.log(`  No available slots on ${day} ${period}`);
        continue;
      }
      
      // Check if any batch still needs labs
      let anyBatchNeedsLab = false;
      let totalMissingLabs = 0;
      for (const batch of batches) {
        const completed = Object.values(labUsagePerBatch[batch]).filter(v => v === 1).length;
        if (completed < labCourses.length) {
          anyBatchNeedsLab = true;
          totalMissingLabs += (labCourses.length - completed);
        }
      }
      
      console.log(`  Total missing labs across all batches: ${totalMissingLabs}`);
      
      if (!anyBatchNeedsLab) {
        console.log('  All batches have completed all labs');
        break;
      }
      
      const [slot1, slot2] = availableSlots[0];
      
      // Initialize the time slots
      if (!schedule[day][slot1]) schedule[day][slot1] = {};
      if (!schedule[day][slot2]) schedule[day][slot2] = {};
      
      let labsScheduledThisSlot = false;
      
      // Each batch gets a DIFFERENT lab at the same time (rotate labs)
      for (let batchIdx = 0; batchIdx < batches.length; batchIdx++) {
        const batch = batches[batchIdx];
        
        // Find a lab this batch hasn't done yet
        // Try to rotate through labs systematically
        let assignedLab = null;
        
        // First, try the lab at position (dayIndex + batchIdx) % labCourses.length
        for (let offset = 0; offset < labCourses.length; offset++) {
          const labIdx = (dayIndex + batchIdx + offset) % labCourses.length;
          const checkLab = labCourses[labIdx];
          
          if (labUsagePerBatch[batch][checkLab.labCode] === 0) {
            assignedLab = checkLab;
            console.log(`  Batch ${batch}: Assigning ${checkLab.labName} (Lab ${labIdx + 1})`);
            break;
          }
        }
        
        if (!assignedLab) {
          console.log(`  Batch ${batch}: All labs completed`);
          continue;
        }
        
        const room = labRooms[batchIdx % labRooms.length];
        
        // Assign this lab to BOTH time slots (2 hours)
        const labData = {
          type: 'lab',
          name: assignedLab.labName,
          code: assignedLab.labCode,
          faculty: assignedLab.faculty?.fullName || 'TBA',
          facultyId: assignedLab.faculty?._id,
          room: room?.roomNumber || 'TBA',
          batch: batch
        };
        
        schedule[day][slot1][batch] = labData;
        schedule[day][slot2][batch] = labData;
        
        labUsagePerBatch[batch][assignedLab.labCode] = 1;
        markFacultyBusy(assignedLab.faculty?._id, day, slot1);
        markFacultyBusy(assignedLab.faculty?._id, day, slot2);
        
        console.log(`  Batch ${batch}: ${assignedLab.labName} in ${room?.roomNumber}`);
        labsScheduledThisSlot = true;
      }
      
      if (labsScheduledThisSlot) {
        scheduledLabCount++;
      }
    }
    
    // Check if all batches got all labs
    console.log('\n=== Lab Completion Status ===');
    batches.forEach(batch => {
      const completed = Object.values(labUsagePerBatch[batch]).filter(v => v === 1).length;
      console.log(`Batch ${batch}: ${completed}/${labCourses.length} labs completed`);
      
      // List missing labs
      const missing = labCourses.filter(lab => labUsagePerBatch[batch][lab.labCode] === 0);
      if (missing.length > 0) {
        console.log(`  Missing: ${missing.map(l => l.labName).join(', ')}`);
      }
    });
  }
  
  // STEP 3: Fill remaining slots with Theory Courses (Wednesday is half day)
  if (courses.length > 0) {
    const coursesPerDay = {};
    let lastScheduledCourse = {}; // Track last course per day to avoid consecutive duplicates
    
    for (let dayIdx = 0; dayIdx < days.length; dayIdx++) {
      const day = days[dayIdx];
      const isWednesday = day === 'Wednesday';
      coursesPerDay[day] = [];
      lastScheduledCourse[day] = null;
      
      for (let slotIdx = 0; slotIdx < timeSlots.length; slotIdx++) {
        const timeSlot = timeSlots[slotIdx];
        const hour = getHourFromSlot(timeSlot);
        
        // Wednesday is half day - skip afternoon slots
        if (isWednesday && hour >= 13) {
          continue;
        }
        
        // Skip if slot is already filled, is break/lunch, or is reserved for labs
        if (schedule[day][timeSlot] !== null && schedule[day][timeSlot] !== undefined) {
          // Don't fill reserved slots with theory courses
          if (schedule[day][timeSlot].type === 'reserved') {
            continue;
          }
          lastScheduledCourse[day] = null; // Reset when we hit a non-course slot
          continue;
        }
        
        // Find best course for this slot
        let bestCourse = null;
        let minUsage = Infinity;
        
        for (const course of courses) {
          // Don't schedule same course consecutively
          if (lastScheduledCourse[day] === course.courseCode) continue;
          
          // Check if course already scheduled today
          if (coursesPerDay[day].includes(course.courseCode)) continue;
          
          // Check faculty availability
          if (!isFacultyAvailable(course.faculty?._id, day, timeSlot)) continue;
          
          // Check if course needs more hours
          if (courseUsageCount[course.courseCode] < course.hoursPerWeek) {
            if (courseUsageCount[course.courseCode] < minUsage) {
              minUsage = courseUsageCount[course.courseCode];
              bestCourse = course;
            }
          }
        }
        
        if (bestCourse) {
          const room = lectureRooms[0] || { roomNumber: 'TBA' };
          
          schedule[day][timeSlot] = {
            type: 'lecture',
            name: bestCourse.courseName,
            code: bestCourse.courseCode,
            faculty: bestCourse.faculty?.fullName || 'TBA',
            facultyId: bestCourse.faculty?._id,
            room: room.roomNumber
          };
          
          courseUsageCount[bestCourse.courseCode]++;
          coursesPerDay[day].push(bestCourse.courseCode);
          lastScheduledCourse[day] = bestCourse.courseCode;
          markFacultyBusy(bestCourse.faculty?._id, day, timeSlot);
        } else {
          lastScheduledCourse[day] = null;
        }
      }
    }
  }
  
  // STEP 4: Fill any remaining empty slots with available courses (Wednesday is half day)
  for (let dayIdx = 0; dayIdx < days.length; dayIdx++) {
    const day = days[dayIdx];
    const isWednesday = day === 'Wednesday';
    
    for (let slotIdx = 0; slotIdx < timeSlots.length; slotIdx++) {
      const timeSlot = timeSlots[slotIdx];
      const hour = getHourFromSlot(timeSlot);
      
      // Wednesday is half day - skip afternoon
      if (isWednesday && hour >= 13) {
        schedule[day][timeSlot] = { type: 'free', name: 'HALF DAY' };
        continue;
      }
      
      if (schedule[day][timeSlot] === null && courses.length > 0) {
        // Find any available course
        for (const course of courses) {
          if (isFacultyAvailable(course.faculty?._id, day, timeSlot)) {
            const room = lectureRooms[0] || { roomNumber: 'TBA' };
            
            schedule[day][timeSlot] = {
              type: 'lecture',
              name: course.courseName,
              code: course.courseCode,
              faculty: course.faculty?.fullName || 'TBA',
              facultyId: course.faculty?._id,
              room: room.roomNumber
            };
            
            markFacultyBusy(course.faculty?._id, day, timeSlot);
            break;
          }
        }
        
        // If still empty, mark as free period
        if (schedule[day][timeSlot] === null) {
          schedule[day][timeSlot] = { type: 'free', name: 'FREE PERIOD' };
        }
      }
    }
  }
  
  return schedule;
}

module.exports = router;
