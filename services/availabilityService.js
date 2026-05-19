const { calendar } = require('../config/google');
const Booking     = require('../models/Booking');
const BlockedSlot = require('../models/BlockedSlot');
const Holiday     = require('../models/Holiday');

const SERVICES = ['General Consultation','Follow-up','Specialist Visit','Lab Results Review','Prescription Renewal'];

function generateTimeSlots(startTime, endTime, durationMinutes, breakTime) {
  const slots = [];
  const toMin = (s) => { const [h,m] = s.split(':').map(Number); return h*60+m; };
  let cur  = toMin(startTime);
  const end = toMin(endTime);
  const breakStart = breakTime?.enabled ? toMin(breakTime.start) : null;
  const breakEnd   = breakTime?.enabled ? toMin(breakTime.end)   : null;

  while (cur + durationMinutes <= end) {
    // Skip break time
    if (breakStart !== null && cur < breakEnd && cur + durationMinutes > breakStart) {
      cur = breakEnd;
      continue;
    }
    const h = String(Math.floor(cur/60)).padStart(2,'0');
    const m = String(cur%60).padStart(2,'0');
    slots.push(`${h}:${m}`);
    cur += durationMinutes;
  }
  return slots;
}

async function getGoogleBusySlots(calendarId, date) {
  try {
    const timeMin = new Date(`${date}T00:00:00`).toISOString();
    const timeMax = new Date(`${date}T23:59:59`).toISOString();
    const response = await calendar.freebusy.query({ requestBody: { timeMin, timeMax, items:[{ id:calendarId }] } });
    return response.data.calendars[calendarId]?.busy || [];
  } catch { return []; }
}

async function getAvailableSlots(doctor, date) {
  const dayOfWeek = new Date(date).getDay();

  // Check weekly holiday (e.g. Friday = 5)
  const weeklyHoliday = await Holiday.findOne({ type:'weekly', dayOfWeek, $or:[{ applyToAll:true },{ doctorIds:doctor._id }] });
  if (weeklyHoliday) return { available:[], all:[], reason:'holiday', holidayName: weeklyHoliday.nameEn };

  // Check specific date holiday
  const dateHoliday = await Holiday.findOne({ type:'date', date, $or:[{ applyToAll:true },{ doctorIds:doctor._id }] });
  if (dateHoliday) return { available:[], all:[], reason:'holiday', holidayName: dateHoliday.nameEn };

  // Check working days
  if (!doctor.workingDays.includes(dayOfWeek)) return { available:[], all:[], reason:'notWorkingDay' };

  const allSlots = generateTimeSlots(doctor.workingHours.start, doctor.workingHours.end, doctor.slotDuration, doctor.breakTime);

  const [dbBookings, blockedSlots] = await Promise.all([
    Booking.find({ doctorId:doctor._id, date, status:{ $nin:['cancelled'] } }).select('time'),
    BlockedSlot.find({ doctorId:doctor._id, date }),
  ]);

  const dbBusy      = new Set(dbBookings.map(b=>b.time));
  const isWholeDay  = blockedSlots.some(s=>s.isWholeDay);
  const blockedTimes= new Set(blockedSlots.filter(s=>!s.isWholeDay&&s.time).map(s=>s.time));
  if (isWholeDay) return { available:[], all:allSlots, reason:'blocked' };

  const googleBusy = await getGoogleBusySlots(doctor.calendarId, date);

  const available = allSlots.filter(slot => {
    if (dbBusy.has(slot) || blockedTimes.has(slot)) return false;
    const ss = new Date(`${date}T${slot}:00`);
    const se = new Date(ss.getTime() + doctor.slotDuration*60000);
    return !googleBusy.some(b => ss < new Date(b.end) && se > new Date(b.start));
  });

  return { available, all:allSlots, blockedTimes:[...blockedTimes] };
}

async function suggestAlternativeDates(doctor, fromDate, daysAhead=7) {
  const suggestions = [];
  const start = new Date(fromDate);
  for (let i=1; i<=daysAhead && suggestions.length<3; i++) {
    const d = new Date(start); d.setDate(d.getDate()+i);
    const dateStr = d.toISOString().split('T')[0];
    const { available } = await getAvailableSlots(doctor, dateStr);
    if (available.length>0) suggestions.push({ date:dateStr, availableCount:available.length });
  }
  return suggestions;
}

module.exports = { getAvailableSlots, suggestAlternativeDates, generateTimeSlots, SERVICES };
