const Holiday = require('../models/Holiday');

exports.getHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.find().populate('createdBy', 'name').sort({ createdAt: -1 });
    res.json(holidays);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.createHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.create({ ...req.body, createdBy: req.user._id });
    await req.log('CREATE_HOLIDAY', 'Holiday', holiday._id, { type: holiday.type });
    res.status(201).json(holiday);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.deleteHoliday = async (req, res) => {
  try {
    await Holiday.findByIdAndDelete(req.params.id);
    await req.log('DELETE_HOLIDAY', 'Holiday', req.params.id);
    res.json({ message: 'Holiday deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
