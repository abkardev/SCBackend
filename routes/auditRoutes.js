const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/auditController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/', protect, requireRole('superadmin'), ctrl.getLogs);

module.exports = router;
