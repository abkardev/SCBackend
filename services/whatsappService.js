const axios = require('axios');

const BASE_URL = `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_ID}/messages`;
const HEADERS = {
  Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
  'Content-Type': 'application/json',
};

/**
 * Send a plain text WhatsApp message.
 */
async function sendTextMessage(to, text) {
  try {
    const response = await axios.post(BASE_URL, {
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body: text },
    }, { headers: HEADERS });
    return response.data;
  } catch (err) {
    console.error('WhatsApp sendText error:', err.response?.data || err.message);
    throw err;
  }
}

/**
 * Send an interactive list message (for slot selection, etc.)
 */
async function sendInteractiveList(to, headerText, bodyText, buttonText, sections) {
  try {
    const response = await axios.post(BASE_URL, {
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: {
        type: 'list',
        header: { type: 'text', text: headerText },
        body: { text: bodyText },
        footer: { text: 'SmartClinic Booking System' },
        action: { button: buttonText, sections },
      },
    }, { headers: HEADERS });
    return response.data;
  } catch (err) {
    console.error('WhatsApp sendList error:', err.response?.data || err.message);
    // Fallback to text message
    const items = sections.flatMap(s => s.rows).map((r, i) => `${i + 1}. ${r.title}`).join('\n');
    return sendTextMessage(to, `${bodyText}\n\n${items}\n\nReply with the number of your choice.`);
  }
}

/**
 * Send booking confirmation message.
 */
async function sendConfirmation(to, booking, doctorName) {
  const text = `✅ *Booking Confirmed!*\n\n` +
    `👤 *Patient:* ${booking.name}\n` +
    `🏥 *Doctor:* ${doctorName}\n` +
    `💊 *Service:* ${booking.service}\n` +
    `📅 *Date:* ${booking.date}\n` +
    `🕐 *Time:* ${booking.time}\n\n` +
    `Your appointment has been saved. We'll send a reminder before your appointment.\n\n` +
    `To cancel or reschedule, please call us directly.`;

  return sendTextMessage(to, text);
}

/**
 * Send appointment reminder.
 */
async function sendReminder(to, booking, doctorName) {
  const text = `⏰ *Appointment Reminder*\n\n` +
    `Hello *${booking.name}*! This is a reminder for your upcoming appointment:\n\n` +
    `🏥 *Doctor:* ${doctorName}\n` +
    `💊 *Service:* ${booking.service}\n` +
    `📅 *Date:* ${booking.date}\n` +
    `🕐 *Time:* ${booking.time}\n\n` +
    `Please arrive 10 minutes early. See you soon! 😊`;

  return sendTextMessage(to, text);
}

module.exports = { sendTextMessage, sendInteractiveList, sendConfirmation, sendReminder };
