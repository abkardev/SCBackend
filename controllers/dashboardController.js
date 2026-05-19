const Booking = require('../models/Booking');
const Doctor = require('../models/Doctor');

exports.getStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = today.slice(0, 7);

    const [
      totalBookings, todayBookings, monthBookings,
      pendingCount, confirmedCount, noShowCount, cancelledCount, completedCount,
      totalDoctors, whatsappBookings, instagramBookings,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ date: today }),
      Booking.countDocuments({ date: { $regex: `^${thisMonth}` } }),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'no-show' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.countDocuments({ status: 'completed' }),
      Doctor.countDocuments({ isActive: true }),
      Booking.countDocuments({ source: 'whatsapp' }),
      Booking.countDocuments({ source: 'instagram' }),
    ]);

    const recentBookings = await Booking.find()
      .populate('doctorId', 'nameEn nameAr specialtyEn specialtyAr').sort({ createdAt: -1 }).limit(5);

    const byDoctor = await Booking.aggregate([
      { $group: { _id: '$doctorId', count: { $sum: 1 } } },
      { $lookup: { from: 'doctors', localField: '_id', foreignField: '_id', as: 'doctor' } },
      { $unwind: '$doctor' },
      { $project: { doctorNameEn: '$doctor.nameEn', doctorNameAr: '$doctor.nameAr', count: 1 } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      totalBookings, todayBookings, monthBookings, totalDoctors,
      whatsappBookings, instagramBookings,
      statusBreakdown: { pending: pendingCount, confirmed: confirmedCount, 'no-show': noShowCount, cancelled: cancelledCount, completed: completedCount },
      recentBookings, byDoctor,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
