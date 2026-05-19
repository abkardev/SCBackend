const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: { type: String },
  userEmail: { type: String },
  action: { type: String, required: true }, // e.g. 'CREATE_BOOKING', 'UPDATE_STATUS'
  entity: { type: String }, // e.g. 'Booking', 'Doctor', 'User'
  entityId: { type: String },
  details: { type: mongoose.Schema.Types.Mixed }, // before/after or extra info
  ip: { type: String },
  userAgent: { type: String },
  status: { type: String, enum: ['success', 'failure'], default: 'success' },
}, { timestamps: true });

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ userId: 1 });
auditLogSchema.index({ action: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
