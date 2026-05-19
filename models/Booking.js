const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  service: { type: String, required: true, trim: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  time: { type: String, required: true }, // HH:MM
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'no-show', 'completed'],
    default: 'pending',
  },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  notes: { type: String },
  // Google Calendar sync
  calendarEventId: { type: String },
  calendarLink: { type: String },
  calendarSynced: { type: Boolean, default: false },
  // WhatsApp
  reminderSent: { type: Boolean, default: false },
  reminderSentAt: { type: Date },
  // Source
  source: { type: String, enum: ['whatsapp', 'dashboard', 'api'], default: 'dashboard' },
}, { timestamps: true });

// Compound index to prevent double bookings
bookingSchema.index({ doctorId: 1, date: 1, time: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);
