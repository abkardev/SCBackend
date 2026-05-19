const { processMessage } = require('../services/botEngine');
const { MSG } = require('../services/arabicMessages');
const Booking = require('../models/Booking');
const axios = require('axios');

const BASE_URL = () => `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_ID}/messages`;
const AUTH_HEADERS = () => ({
  Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
  'Content-Type': 'application/json',
});

// ─── WhatsApp send adapter ────────────────────────────────────────────────────

const whatsappAdapter = {
  sendText: async (to, text) => {
    try {
      await axios.post(BASE_URL(), {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: text },
      }, { headers: AUTH_HEADERS() });
    } catch (err) {
      console.error('WA sendText error:', err.response?.data || err.message);
    }
  },

  sendList: async (to, headerText, bodyText, buttonText, sections) => {
    try {
      await axios.post(BASE_URL(), {
        messaging_product: 'whatsapp',
        to,
        type: 'interactive',
        interactive: {
          type: 'list',
          header: { type: 'text', text: headerText },
          body: { text: bodyText },
          footer: { text: 'SmartClinic 🏥' },
          action: { button: buttonText, sections },
        },
      }, { headers: AUTH_HEADERS() });
    } catch (err) {
      const items = sections.flatMap((s) => s.rows).map((r, i) => `${i + 1}. ${r.title}`).join('\n');
      await whatsappAdapter.sendText(to, `${bodyText}\n\n${items}\n\nأرسل رقم اختيارك.`);
    }
  },
};

// ─── Webhook verification ─────────────────────────────────────────────────────
exports.verifyWebhook = (req, res) => {
  const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query;
  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) return res.status(200).send(challenge);
  res.sendStatus(403);
};

// ─── Incoming message handler ─────────────────────────────────────────────────
exports.handleWebhook = async (req, res) => {
  res.sendStatus(200);
  try {
    const message = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message) return;
    const phone = message.from;
    const userInput =
      message.type === 'text' ? message.text.body.trim() :
      message.type === 'interactive' ? (message.interactive?.list_reply?.id || message.interactive?.button_reply?.id || '') : '';
    await processMessage(phone, userInput, whatsappAdapter);
  } catch (err) {
    console.error('WhatsApp webhook error:', err);
  }
};

// ─── Send reminder from dashboard ────────────────────────────────────────────
exports.sendReminder = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('doctorId', 'name');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    await whatsappAdapter.sendText(booking.phone, MSG.reminder(booking, booking.doctorId?.name || 'الطبيب'));
    await Booking.findByIdAndUpdate(req.params.id, { reminderSent: true, reminderSentAt: new Date() });
    res.json({ message: 'تم إرسال التذكير بنجاح' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
