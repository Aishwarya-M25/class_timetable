const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
  semester: { type: String, required: true },
  section: { type: String, default: 'A' },
  schedule: { type: Object, required: true },
  isPublished: { type: Boolean, default: false },
  generatedAt: { type: Date, default: Date.now },
  publishedAt: { type: Date }
});

module.exports = mongoose.model('Timetable', timetableSchema);
