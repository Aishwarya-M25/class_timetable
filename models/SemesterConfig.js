const mongoose = require('mongoose');

const semesterConfigSchema = new mongoose.Schema({
  semester: { type: String, required: true, unique: true },
  totalStudents: { type: Number, required: true },
  sections: { type: Number, default: 1 },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  breakDuration: { type: Number, default: 15 },
  lunchDuration: { type: Number, default: 45 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SemesterConfig', semesterConfigSchema);
