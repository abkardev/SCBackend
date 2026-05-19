const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  titleEn:     { type: String, required: true, trim: true },
  titleAr:     { type: String, required: true, trim: true },
  descriptionEn: { type: String, trim: true },
  descriptionAr: { type: String, trim: true },
  imageUrl:    { type: String },           // path to uploaded file
  imageBase64: { type: String },           // base64 for WhatsApp/IG display
  code:        { type: String, trim: true },
  isActive:    { type: Boolean, default: true },
  expiresAt:   { type: Date },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Offer', offerSchema);
