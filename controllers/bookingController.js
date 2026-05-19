const Booking = require('../models/Booking');
const Doctor = require('../models/Doctor');
const { createCalendarEvent, updateCalendarEvent, deleteCalendarEvent } = require('../services/googleCalendarService');
const { getAvailableSlots } = require('../services/availabilityService');

exports.getAllBookings = async (req, res) => {
  try {
    const { doctorId, date, status, startDate, endDate } = req.query;
    const filter = {};

    if (doctorId) filter.doctorId = doctorId;
    if (status) filter.status = status;
    if (date) {
      filter.date = date;
    } else if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = startDate;
      if (endDate) filter.date.$lte = endDate;
    }

    const bookings = await Booking.find(filter)
      .populate('doctorId', 'nameEn nameAr specialtyEn specialtyAr')
      .sort({ date: 1, time: 1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('doctorId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createBooking = async (req, res) => {
  try {
    const { doctorId, date, time } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // Check availability
    const { available } = await getAvailableSlots(doctor, date);
    if (!available.includes(time)) {
      return res.status(409).json({ message: 'This time slot is not available', available });
    }

    const booking = await Booking.create(req.body);

    // Sync to Google Calendar
    const calendarResult = await createCalendarEvent(booking, doctor);
    if (calendarResult) {
      await Booking.findByIdAndUpdate(booking._id, {
        ...calendarResult,
        calendarSynced: true,
      });
    }

    const populated = await Booking.findById(booking._id).populate('doctorId', 'nameEn nameAr specialtyEn specialtyAr');
    res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'This time slot is already booked' });
    }
    res.status(400).json({ message: err.message });
  }
};

exports.updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('doctorId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const updated = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('doctorId', 'nameEn nameAr specialtyEn specialtyAr');

    // Update Google Calendar if date/time changed
    if (req.body.date || req.body.time) {
      await updateCalendarEvent(updated, updated.doctorId);
    }

    res.json(updated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'This time slot is already booked' });
    }
    res.status(400).json({ message: err.message });
  }
};

exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('doctorId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (booking.calendarEventId && booking.doctorId?.calendarId) {
      await deleteCalendarEvent(booking.doctorId.calendarId, booking.calendarEventId);
    }

    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) return res.status(400).json({ message: 'doctorId and date are required' });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const result = await getAvailableSlots(doctor, date);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.dragAndDropUpdate = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, time } = req.body;

    const booking = await Booking.findById(id).populate('doctorId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const doctor = booking.doctorId;

    // Check new slot availability
    const { available } = await getAvailableSlots(doctor, date);
    if (!available.includes(time)) {
      return res.status(409).json({ message: 'Target slot is not available' });
    }

    booking.date = date;
    booking.time = time;
    await booking.save();

    // Update Google Calendar
    await updateCalendarEvent(booking, doctor);

    res.json(booking);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'This time slot is already booked' });
    }
    res.status(400).json({ message: err.message });
  }
};
