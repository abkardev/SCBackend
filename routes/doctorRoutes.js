// // routes/doctorRoutes.js
// const express = require('express');
// const router = express.Router();
// const ctrl = require('../controllers/doctorController');

// router.get('/', ctrl.getAllDoctors);
// router.get('/:id', ctrl.getDoctorById);
// router.post('/', ctrl.createDoctor);
// router.put('/:id', ctrl.updateDoctor);
// router.delete('/:id', ctrl.deleteDoctor);

// module.exports = router;

const express = require('express');
const router = express.Router();

const ctrl = require('../controllers/doctorController');
const { protect, requireRole } = require('../middleware/auth');
const { attachLogger } = require('../middleware/audit');

router.get(
  '/',
  protect,
  ctrl.getAllDoctors
);

router.get(
  '/:id',
  protect,
  ctrl.getDoctorById
);

router.post(
  '/',
  protect,
  attachLogger,
  requireRole('superadmin','admin'),
  ctrl.createDoctor
);

router.put(
  '/:id',
  protect,
  attachLogger,
  requireRole('superadmin','admin'),
  ctrl.updateDoctor
);

router.delete(
  '/:id',
  protect,
  attachLogger,
  requireRole('superadmin','admin'),
  ctrl.deleteDoctor
);

module.exports = router;