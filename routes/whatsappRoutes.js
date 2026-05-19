const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/whatsappController');

router.get('/webhook', ctrl.verifyWebhook);
router.post('/webhook', ctrl.handleWebhook);
router.post('/reminder/:id', ctrl.sendReminder);

module.exports = router;
