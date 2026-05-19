const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/blockedSlotController');
const { protect, requireRole } = require('../middleware/auth');
const { attachLogger } = require('../middleware/audit');

router.get('/', protect, ctrl.getBlockedSlots);
router.post('/', protect, attachLogger, requireRole('superadmin', 'admin', 'doctor'), ctrl.blockSlot);
router.delete('/:id', protect, attachLogger, requireRole('superadmin', 'admin', 'doctor'), ctrl.unblockSlot);

module.exports = router;
