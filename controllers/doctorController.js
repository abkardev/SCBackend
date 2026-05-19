const Doctor = require('../models/Doctor');

exports.getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isActive: true }).sort({ name: 1 });
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// exports.createDoctor = async (req, res) => {
//   try {
//     const doctor = await Doctor.create(req.body);
//     res.status(201).json(doctor);
//   } catch (err) {
//     res.status(400).json({ message: err.message });
//   }
// };
exports.createDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.create(req.body);

    await req.log(
      'CREATE_DOCTOR',
      'Doctor',
      doctor._id,
      {
        doctorName: doctor.nameEn || doctor.nameAr
      }
    );

    res.status(201).json(doctor);

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// exports.updateDoctor = async (req, res) => {
//   try {
//     const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
//     if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
//     res.json(doctor);
//   } catch (err) {
//     res.status(400).json({ message: err.message });
//   }
// };
exports.updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new:true, runValidators:true }
    );

    if (!doctor)
      return res.status(404).json({
        message:'Doctor not found'
      });

    await req.log(
      'UPDATE_DOCTOR',
      'Doctor',
      doctor._id,
      {
        doctorName: doctor.nameEn || doctor.nameAr
      }
    );

    res.json(doctor);

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// exports.deleteDoctor = async (req, res) => {
//   try {
//     await Doctor.findByIdAndUpdate(req.params.id, { isActive: false });
//     res.json({ message: 'Doctor deactivated' });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

exports.deleteDoctor = async (req, res) => {
  try {

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isActive:false },
      { new:true }
    );

    await req.log(
      'DELETE_DOCTOR',
      'Doctor',
      doctor._id,
      {
        doctorName: doctor.nameEn || doctor.nameAr
      }
    );

    res.json({
      message:'Doctor deactivated'
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
