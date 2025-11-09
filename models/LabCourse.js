const mongoose = require('mongoose');

const labCourseSchema = new mongoose.Schema({
  labCode: { type: String, required: true, unique: true },
  labName: { type: String, required: true },
  hoursPerSession: { type: Number, required: true },
  hoursPerWeek: { type: Number, required: true },
  semester: { type: String, required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LabCourse', labCourseSchema);
