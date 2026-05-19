const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/googleController');

router.get('/auth', ctrl.getAuthUrl);
router.get('/oauth2callback', ctrl.oauth2Callback);
router.post('/sync/:doctorId', ctrl.syncFromGoogle);
router.post('/sync-all', ctrl.syncAllDoctors);

module.exports = router;
