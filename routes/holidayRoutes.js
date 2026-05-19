const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/holidayController');
const { protect, requireRole } = require('../middleware/auth');
const { attachLogger } = require('../middleware/audit');

router.get('/', ctrl.getHolidays);
router.post('/', protect, attachLogger, requireRole('superadmin','admin'), ctrl.createHoliday);
router.delete('/:id', protect, attachLogger, requireRole('superadmin','admin'), ctrl.deleteHoliday);

module.exports = router;
