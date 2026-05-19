const mongoose = require('mongoose');

const holidaySchema = new mongoose.Schema({
  type:       { type: String, enum: ['weekly', 'date'], required: true },
  dayOfWeek:  { type: Number, min: 0, max: 6 },  // 0=Sun..6=Sat — for weekly
  date:       { type: String },                    // YYYY-MM-DD — for one-off
  nameEn:     { type: String, default: '' },
  nameAr:     { type: String, default: '' },
  applyToAll: { type: Boolean, default: true },    // all doctors or specific
  doctorIds:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' }],
  createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Holiday', holidaySchema);
