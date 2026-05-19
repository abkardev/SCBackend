const mongoose = require('mongoose');

const blockedSlotSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  time: { type: String }, // HH:MM — null means whole day blocked
  reason: { type: String, default: '' },
  blockedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isWholeDay: { type: Boolean, default: false },
  syncedToGoogle: { type: Boolean, default: false },
  googleEventId: { type: String },
}, { timestamps: true });

blockedSlotSchema.index({ doctorId: 1, date: 1 });

module.exports = mongoose.model('BlockedSlot', blockedSlotSchema);
