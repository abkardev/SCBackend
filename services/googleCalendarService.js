const { calendar } = require('../config/google');
const Booking = require('../models/Booking');
const Doctor = require('../models/Doctor');

/**
 * Create a Google Calendar event for a booking.
 */
async function createCalendarEvent(booking, doctor) {
  try {
    const startDateTime = new Date(`${booking.date}T${booking.time}:00`);
    const endDateTime = new Date(startDateTime.getTime() + (doctor.slotDuration || 30) * 60000);

    const event = {
      summary: `${booking.service} - ${booking.name}`,
      description: `Patient: ${booking.name}\nPhone: ${booking.phone}\nService: ${booking.service}\nBooking ID: ${booking._id}`,
      start: { dateTime: startDateTime.toISOString(), timeZone: 'Asia/Riyadh' },
      end: { dateTime: endDateTime.toISOString(), timeZone: 'Asia/Riyadh' },
      reminders: {
        useDefault: false,
        overrides: [{ method: 'email', minutes: 60 }, { method: 'popup', minutes: 30 }],
      },
    };

    const response = await calendar.events.insert({
      calendarId: doctor.calendarId,
      requestBody: event,
    });

    return {
      calendarEventId: response.data.id,
      calendarLink: response.data.htmlLink,
    };
  } catch (err) {
    console.error('Create calendar event error:', err.message);
    return null;
  }
}

/**
 * Update an existing Google Calendar event.
 */
async function updateCalendarEvent(booking, doctor) {
  if (!booking.calendarEventId) return null;

  try {
    const startDateTime = new Date(`${booking.date}T${booking.time}:00`);
    const endDateTime = new Date(startDateTime.getTime() + (doctor.slotDuration || 30) * 60000);

    const response = await calendar.events.patch({
      calendarId: doctor.calendarId,
      eventId: booking.calendarEventId,
      requestBody: {
        summary: `${booking.service} - ${booking.name}`,
        start: { dateTime: startDateTime.toISOString(), timeZone: 'Asia/Riyadh' },
        end: { dateTime: endDateTime.toISOString(), timeZone: 'Asia/Riyadh' },
      },
    });

    return { calendarLink: response.data.htmlLink };
  } catch (err) {
    console.error('Update calendar event error:', err.message);
    return null;
  }
}

/**
 * Delete a Google Calendar event.
 */
async function deleteCalendarEvent(calendarId, eventId) {
  try {
    await calendar.events.delete({ calendarId, eventId });
    return true;
  } catch (err) {
    console.error('Delete calendar event error:', err.message);
    return false;
  }
}

/**
 * Sync Google Calendar events into the database (Google → System).
 */
async function syncFromGoogle(doctor) {
  try {
    const timeMin = new Date().toISOString();
    const timeMax = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days ahead

    const response = await calendar.events.list({
      calendarId: doctor.calendarId,
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = response.data.items || [];
    let inserted = 0;

    for (const event of events) {
      if (!event.start?.dateTime) continue;

      const existing = await Booking.findOne({ calendarEventId: event.id });
      if (existing) continue;

      const startDate = new Date(event.start.dateTime);
      const dateStr = startDate.toISOString().split('T')[0];
      const timeStr = startDate.toTimeString().slice(0, 5);

      // Parse description for patient info
      const desc = event.description || '';
      const nameMatch = desc.match(/Patient:\s*(.+)/);
      const phoneMatch = desc.match(/Phone:\s*(.+)/);
      const serviceMatch = desc.match(/Service:\s*(.+)/);

      // Skip if already from our system (has Booking ID in description)
      if (desc.includes('Booking ID:')) continue;

      await Booking.create({
        name: nameMatch?.[1]?.trim() || event.summary || 'Unknown',
        phone: phoneMatch?.[1]?.trim() || 'N/A',
        service: serviceMatch?.[1]?.trim() || 'Consultation',
        date: dateStr,
        time: timeStr,
        doctorId: doctor._id,
        calendarEventId: event.id,
        calendarLink: event.htmlLink,
        calendarSynced: true,
        source: 'api',
        status: 'confirmed',
      });
      inserted++;
    }

    return { synced: inserted, total: events.length };
  } catch (err) {
    console.error('Sync from Google error:', err.message);
    throw err;
  }
}

module.exports = { createCalendarEvent, updateCalendarEvent, deleteCalendarEvent, syncFromGoogle };
