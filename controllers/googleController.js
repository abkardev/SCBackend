const { oauth2Client, calendar } = require('../config/google');
const { syncFromGoogle } = require('../services/googleCalendarService');
const Doctor = require('../models/Doctor');

// Get OAuth2 URL
exports.getAuthUrl = (req, res) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/calendar'],
    prompt: 'consent',
  });
  res.json({ url });
};

// OAuth2 callback
exports.oauth2Callback = async (req, res) => {
  try {
    const { code } = req.query;
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    res.json({
      message: 'Authentication successful',
      refresh_token: tokens.refresh_token,
      hint: 'Add GOOGLE_REFRESH_TOKEN to your .env file',
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Sync from Google Calendar for a specific doctor
exports.syncFromGoogle = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const result = await syncFromGoogle(doctor);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Sync from Google for all doctors
exports.syncAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isActive: true });
    const results = [];

    for (const doctor of doctors) {
      try {
        const result = await syncFromGoogle(doctor);
        results.push({ doctor: doctor.name, ...result });
      } catch (err) {
        results.push({ doctor: doctor.name, error: err.message });
      }
    }

    res.json({ results });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
