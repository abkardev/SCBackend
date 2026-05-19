const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/authController');
const { protect, requireRole } = require('../middleware/auth');
const { attachLogger } = require('../middleware/audit');

// Public
router.post('/login',                ctrl.login);
router.post('/forgot-password',      ctrl.forgotPassword);
router.post('/reset-password/:token',ctrl.resetPassword);

// Register: open ONLY when no users exist (first bootstrap), otherwise requires admin/superadmin
router.post('/register', ctrl.register);

// Protected
router.get('/me', protect, ctrl.getMe);

// Admin-only user management
router.get('/users',
protect, attachLogger,
requireRole('superadmin'),
ctrl.getUsers);

router.patch('/users/:id/status',
protect, attachLogger,
requireRole('superadmin'),
ctrl.updateUserStatus);

router.patch('/users/:id/role',
protect, attachLogger,
requireRole('superadmin'),
ctrl.updateUserRole);

router.delete('/users/:id',
protect, attachLogger,
requireRole('superadmin'),
ctrl.deleteUser);
// router.get('/users',          protect, attachLogger, requireRole('superadmin','admin'), ctrl.getUsers);
// router.patch('/users/:id/status', protect, attachLogger, requireRole('superadmin','admin'), ctrl.updateUserStatus);
// router.patch('/users/:id/role',   protect, attachLogger, requireRole('superadmin','admin'), ctrl.updateUserRole);
// router.delete('/users/:id',       protect, attachLogger, requireRole('superadmin','admin'), ctrl.deleteUser);

module.exports = router;
