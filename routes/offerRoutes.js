const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/offerController');
const { protect, requireRole } = require('../middleware/auth');
const { attachLogger } = require('../middleware/audit');

router.get('/', ctrl.getOffers);
router.post('/', protect, attachLogger, requireRole('superadmin','admin'), ctrl.createOffer);
router.put('/:id', protect, attachLogger, requireRole('superadmin','admin'), ctrl.updateOffer);
router.delete('/:id', protect, attachLogger, requireRole('superadmin','admin'), ctrl.deleteOffer);

module.exports = router;
