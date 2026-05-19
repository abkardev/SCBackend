const BlockedSlot = require('../models/BlockedSlot');
const Doctor = require('../models/Doctor');
const { calendar } = require('../config/google');

exports.getBlockedSlots = async (req, res) => {
  try {
    const { doctorId, date, startDate, endDate } = req.query;
    const filter = {};
    if (doctorId) filter.doctorId = doctorId;
    if (date) filter.date = date;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = startDate;
      if (endDate) filter.date.$lte = endDate;
    }
    const slots = await BlockedSlot.find(filter).populate('blockedBy', 'name').sort({ date: 1, time: 1 });
    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.blockSlot = async (req, res) => {
  try {
    const { doctorId, date, time, reason, isWholeDay } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // If role is doctor, ensure they can only block their own slots
    if (req.user.role === 'doctor' && req.user.doctorId?.toString() !== doctorId) {
      return res.status(403).json({ message: 'Can only block your own slots' });
    }

    const slot = await BlockedSlot.create({
      doctorId, date, time: isWholeDay ? null : time,
      reason, isWholeDay, blockedBy: req.user._id,
    });

    // Optionally create a Google Calendar blocker event
    try {
      const startDT = new Date(`${date}T${isWholeDay ? '00:00' : time}:00`);
      const endDT = isWholeDay
        ? new Date(`${date}T23:59:59`)
        : new Date(startDT.getTime() + 30 * 60000);

      const event = await calendar.events.insert({
        calendarId: doctor.calendarId,
        requestBody: {
          summary: `🚫 ${reason || 'Unavailable'}`,
          start: { dateTime: startDT.toISOString(), timeZone: 'Asia/Riyadh' },
          end: { dateTime: endDT.toISOString(), timeZone: 'Asia/Riyadh' },
          transparency: 'opaque',
        },
      });
      await BlockedSlot.findByIdAndUpdate(slot._id, { syncedToGoogle: true, googleEventId: event.data.id });
    } catch (gErr) {
      console.error('Google Calendar block sync failed:', gErr.message);
    }

    await req.log('BLOCK_SLOT', 'BlockedSlot', slot._id, { doctorId, date, time, reason });
    res.status(201).json(slot);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Slot already blocked' });
    res.status(400).json({ message: err.message });
  }
};

exports.unblockSlot = async (req, res) => {
  try {
    const slot = await BlockedSlot.findById(req.params.id).populate('doctorId');
    if (!slot) return res.status(404).json({ message: 'Blocked slot not found' });

    if (req.user.role === 'doctor' && req.user.doctorId?.toString() !== slot.doctorId._id.toString()) {
      return res.status(403).json({ message: 'Can only unblock your own slots' });
    }

    // Remove from Google Calendar if synced
    if (slot.syncedToGoogle && slot.googleEventId) {
      try {
        await calendar.events.delete({ calendarId: slot.doctorId.calendarId, eventId: slot.googleEventId });
      } catch (gErr) {
        console.error('Google Calendar unblock sync failed:', gErr.message);
      }
    }

    await BlockedSlot.findByIdAndDelete(req.params.id);
    await req.log('UNBLOCK_SLOT', 'BlockedSlot', req.params.id, { doctorId: slot.doctorId._id });
    res.json({ message: 'Slot unblocked' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
