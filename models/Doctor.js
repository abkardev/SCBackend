const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  // Bilingual name
  nameEn: { type: String, required: true, trim: true },
  nameAr: { type: String, required: true, trim: true },
  // Bilingual specialty
  specialtyEn: { type: String, trim: true },
  specialtyAr: { type: String, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, trim: true },
  calendarId: { type: String, required: true },
  workingHours: {
    start: { type: String, default: '09:00' },
    end:   { type: String, default: '17:00' },
  },
  workingDays: { type: [Number], default: [0, 1, 2, 3, 4] }, // 0=Sun…6=Sat
  // Break time
  breakTime: {
    enabled:  { type: Boolean, default: false },
    start:    { type: String, default: '13:00' },
    end:      { type: String, default: '14:00' },
    duration: { type: Number, default: 60 }, // minutes
  },
  slotDuration: { type: Number, default: 30 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Virtual for backward compat
doctorSchema.virtual('name').get(function() { return this.nameEn; });

module.exports = mongoose.model('Doctor', doctorSchema);
