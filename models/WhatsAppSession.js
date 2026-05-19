const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  step: {
    type: String,
    enum: ['main_menu', 'select_doctor', 'select_service', 'select_date', 'select_time', 'ask_name', 'ask_call_time', 'offers', 'done'],
    default: 'main_menu',
  },
  data: {
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    doctorName: String,
    service: String,
    date: String,
    time: String,
    name: String,
    callTime: String,
  },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 30 * 60 * 1000) },
}, { timestamps: true });

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
module.exports = mongoose.model('WhatsAppSession', sessionSchema);
