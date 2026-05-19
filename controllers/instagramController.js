/**
 * Instagram Messaging Bot Controller
 * Uses the Meta Graph API (Messenger Platform for Instagram).
 * Shares the same Arabic bot engine as WhatsApp.
 */
const { processMessage } = require('../services/botEngine');
const { MSG } = require('../services/arabicMessages');
const axios = require('axios');

const GRAPH_URL = 'https://graph.facebook.com/v18.0/me/messages';
const AUTH_HEADERS = () => ({
  Authorization: `Bearer ${process.env.INSTAGRAM_PAGE_ACCESS_TOKEN}`,
  'Content-Type': 'application/json',
});

// ─── Instagram send adapter ───────────────────────────────────────────────────
// Instagram DM only supports text + quick_replies (no interactive list like WhatsApp).
// We emulate the list as a numbered text message with quick_reply buttons (max 13).

const instagramAdapter = {
  sendText: async (recipientId, text) => {
    try {
      await axios.post(GRAPH_URL, {
        recipient: { id: recipientId },
        message: { text },
      }, { headers: AUTH_HEADERS() });
    } catch (err) {
      console.error('IG sendText error:', err.response?.data || err.message);
    }
  },

  /**
   * Emulate a list as numbered text + quick_reply buttons.
   * Instagram allows up to 13 quick replies; if more, fall back to plain numbered list.
   */
  sendList: async (recipientId, headerText, bodyText, buttonText, sections) => {
    const rows = sections.flatMap((s) => s.rows);
    const numberedText = `${bodyText}\n\n` + rows.map((r, i) => `${i + 1}. ${r.title}${r.description ? ' — ' + r.description : ''}`).join('\n');

    if (rows.length <= 13) {
      try {
        await axios.post(GRAPH_URL, {
          recipient: { id: recipientId },
          message: {
            text: numberedText,
            quick_replies: rows.map((r) => ({
              content_type: 'text',
              title: r.title.slice(0, 20), // IG quick_reply max 20 chars
              payload: r.id,
            })),
          },
        }, { headers: AUTH_HEADERS() });
        return;
      } catch (err) {
        console.error('IG sendList quick_replies error:', err.response?.data || err.message);
      }
    }

    // Fallback: plain numbered text
    await instagramAdapter.sendText(recipientId, numberedText + '\n\nأرسل رقم اختيارك.');
  },
};

// ─── Webhook verification ─────────────────────────────────────────────────────
exports.verifyWebhook = (req, res) => {
  const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query;
  if (mode === 'subscribe' && token === process.env.INSTAGRAM_VERIFY_TOKEN) return res.status(200).send(challenge);
  res.sendStatus(403);
};

// ─── Incoming message handler ─────────────────────────────────────────────────
exports.handleWebhook = async (req, res) => {
  res.sendStatus(200); // acknowledge immediately

  try {
    const body = req.body;
    if (body.object !== 'instagram') return;

    for (const entry of body.entry || []) {
      for (const event of entry.messaging || []) {
        const senderId = event.sender?.id;
        if (!senderId) continue;

        let userInput = '';

        if (event.message?.text) {
          userInput = event.message.text.trim();
        } else if (event.message?.quick_reply?.payload) {
          userInput = event.message.quick_reply.payload;
        } else if (event.postback?.payload) {
          userInput = event.postback.payload;
        }

        if (!userInput) continue;

        // Prefix with ig_ so botEngine distinguishes Instagram sessions from WhatsApp
        const sessionId = `ig_${senderId}`;
        await processMessage(sessionId, userInput, instagramAdapter);
      }
    }
  } catch (err) {
    console.error('Instagram webhook error:', err);
  }
};
