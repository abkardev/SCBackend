const WhatsAppSession = require('../models/WhatsAppSession');
const Doctor  = require('../models/Doctor');
const Booking = require('../models/Booking');
const Offer   = require('../models/Offer');
const { getAvailableSlots, suggestAlternativeDates, SERVICES } = require('./availabilityService');
const { createCalendarEvent } = require('./googleCalendarService');
const { MSG, CALL_TIMES } = require('./arabicMessages');

const TRIGGERS = ['مرحبا','مرحباً','احجز','hi','hello','start','book','هلا','السلام عليكم','اهلا','رئيسية'];

async function processMessage(userId, input, adapter) {
  const norm  = (input||'').trim();
  const lower = norm.toLowerCase();
  let session = await WhatsAppSession.findOne({ phone: userId });
  const isGreeting = TRIGGERS.some(w => lower.includes(w));

  if (!session || isGreeting) {
    await WhatsAppSession.deleteOne({ phone: userId });
    session = await WhatsAppSession.create({ phone: userId, step:'main_menu', data:{} });
    return sendMainMenu(userId, adapter);
  }

  switch (session.step) {
    case 'main_menu':      return handleMainMenu(session, norm, adapter);
    case 'select_doctor':  return handleDoctor(session, norm, adapter);
    case 'select_service': return handleService(session, norm, adapter);
    case 'select_date':    return handleDate(session, norm, adapter);
    case 'select_time':    return handleTime(session, norm, adapter);
    case 'ask_name':       return handleName(session, norm, adapter);
    case 'ask_call_time':  return handleCallTime(session, norm, adapter);
    case 'offers':         return handleOfferAction(session, norm, adapter);
    default: return adapter.sendText(userId, MSG.notFound);
  }
}

async function sendMainMenu(userId, adapter) {
  const sections = [{ title:'الخيارات', rows:[
    { id:'menu_book',    title: MSG.menuOptions.book,    description:'احجز موعدك مع أحد أطبائنا' },
    { id:'menu_offers',  title: MSG.menuOptions.offers,  description:'اعرض العروض والخصومات' },
    { id:'menu_contact', title: MSG.menuOptions.contact, description:'للتواصل مع فريق الدعم' },
  ]}];
  return adapter.sendList(userId, '🏥 SmartClinic', MSG.welcome(), 'اختر', sections);
}

async function handleMainMenu(session, input, adapter) {
  if (input==='menu_book'||input.includes('حجز'))  { session.step='select_doctor'; await session.save(); return sendDoctors(session.phone,adapter); }
  if (input==='menu_offers'||input.includes('عرض')){ session.step='offers';         await session.save(); return sendOffers(session.phone,adapter); }
  if (input==='menu_contact') return adapter.sendText(session.phone,'📞 *تواصل معنا*\n\n☎️ هاتف: 920XXXXXXX\n✉️ info@smartclinic.sa\n\nأوقات العمل: الأحد – الخميس، 9 ص – 5 م');
  return sendMainMenu(session.phone, adapter);
}

// Dynamic offers from DB
async function sendOffers(userId, adapter) {
  const offers = await Offer.find({ isActive:true }).sort({ createdAt:-1 }).limit(10);
  if (!offers.length) return adapter.sendText(userId, MSG.noOffers);

  let text = MSG.offersHeader;
  offers.forEach((o,i) => {
    text += `${i+1}. *${o.titleAr}*\n   ${o.descriptionAr||''}\n`;
    if (o.code) text += `   كود الخصم: \`${o.code}\`\n`;
    if (o.expiresAt) text += `   ⏰ صالح حتى: ${new Date(o.expiresAt).toLocaleDateString('ar-SA')}\n`;
    text += '\n';
  });
  text += MSG.offersFooter;

  const sections = [{ title:'الإجراءات', rows:[
    { id:'menu_book', title:'📅 احجز الآن', description:'اضغط للحجز' },
  ]}];
  return adapter.sendList(userId, '🎁 العروض', text, 'الإجراءات', sections);
}

async function handleOfferAction(session, input, adapter) {
  session.step='select_doctor'; await session.save();
  return sendDoctors(session.phone, adapter);
}

async function sendDoctors(userId, adapter) {
  const doctors = await Doctor.find({ isActive:true });
  if (!doctors.length) return adapter.sendText(userId, MSG.noDoctors);
  const sections = [{ title:'الأطباء', rows: doctors.map(d=>({ id:d._id.toString(), title:`د. ${d.nameAr||d.nameEn}`, description:d.specialtyAr||d.specialtyEn||'طب عام' })) }];
  return adapter.sendList(userId, '👨‍⚕️ اختر الطبيب', MSG.selectDoctor, 'اختر طبيباً', sections);
}

async function handleDoctor(session, input, adapter) {
  const doc = await Doctor.findById(input).catch(()=>null);
  if (!doc) return adapter.sendText(session.phone,'⚠️ اختيار غير صحيح.');
  session.data.doctorId   = doc._id;
  session.data.doctorName = doc.nameAr||doc.nameEn;
  session.step='select_service'; session.expiresAt=new Date(Date.now()+30*60000);
  await session.save();
  const sections=[{ title:'الخدمات', rows: SERVICES.map((s,i)=>({ id:`svc_${i}`, title:s })) }];
  return adapter.sendList(session.phone, `د. ${session.data.doctorName}`, MSG.selectService(session.data.doctorName),'اختر خدمة',sections);
}

async function handleService(session, input, adapter) {
  const idx = parseInt(input.replace('svc_',''));
  const svc = SERVICES[isNaN(idx)?-1:idx];
  if (!svc) return adapter.sendText(session.phone,'⚠️ اختيار غير صحيح.');
  session.data.service=svc; session.step='select_date'; session.expiresAt=new Date(Date.now()+30*60000);
  await session.save();
  return adapter.sendText(session.phone, MSG.selectDate);
}

async function handleDate(session, input, adapter) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) return adapter.sendText(session.phone, MSG.invalidDate);
  const d = new Date(input); const today=new Date(); today.setHours(0,0,0,0);
  if (d<today) return adapter.sendText(session.phone, MSG.pastDate);
  const doc = await Doctor.findById(session.data.doctorId);
  const { available, reason } = await getAvailableSlots(doc, input);
  if (!available.length) {
    if (reason==='holiday') return adapter.sendText(session.phone,`🎌 هذا اليوم عطلة رسمية. يرجى اختيار تاريخ آخر.`);
    const alts = await suggestAlternativeDates(doc, input);
    return adapter.sendText(session.phone, MSG.noSlots(input, alts));
  }
  session.data.date=input; session.step='select_time'; session.expiresAt=new Date(Date.now()+30*60000);
  await session.save();
  const sections=[{ title:`الأوقات المتاحة — ${input}`, rows: available.slice(0,10).map(t=>({ id:`time_${t}`, title:t, description:'متاح ✓' })) }];
  return adapter.sendList(session.phone,'🕐 اختر الوقت',MSG.selectTime(input),'اختر وقتاً',sections);
}

async function handleTime(session, input, adapter) {
  const t = input.replace('time_','');
  if (!/^\d{2}:\d{2}$/.test(t)) return adapter.sendText(session.phone,'⚠️ اختيار غير صحيح.');
  session.data.time=t; session.step='ask_name'; session.expiresAt=new Date(Date.now()+30*60000);
  await session.save();
  return adapter.sendText(session.phone, MSG.askName);
}

async function handleName(session, input, adapter) {
  if (['إلغاء','cancel'].includes(input.toLowerCase())) {
    await WhatsAppSession.deleteOne({ phone:session.phone });
    return adapter.sendText(session.phone, MSG.cancelled);
  }
  if (input.length<2) return adapter.sendText(session.phone,'⚠️ يرجى إرسال اسمك الكامل.');
  session.data.name=input; session.step='ask_call_time'; session.expiresAt=new Date(Date.now()+30*60000);
  await session.save();
  const sections=[{ title:'اختر الوقت المناسب', rows: CALL_TIMES.map(ct=>({ id:ct.id, title:ct.title, description:ct.description })) }];
  return adapter.sendList(session.phone,'📞 وقت التواصل',MSG.askCallTime,'اختر الوقت',sections);
}

async function handleCallTime(session, input, adapter) {
  const ct = CALL_TIMES.find(c=>c.id===input);
  session.data.callTime = ct ? ct.title : input;
  await session.save();
  try {
    const booking = await Booking.create({ name:session.data.name, phone:session.phone, service:session.data.service, date:session.data.date, time:session.data.time, doctorId:session.data.doctorId, source:session.phone.startsWith('ig_')?'instagram':'whatsapp', status:'confirmed', notes:`أفضل وقت للتواصل: ${session.data.callTime}` });
    const doc = await Doctor.findById(session.data.doctorId);
    const cal = await createCalendarEvent(booking, doc);
    if (cal) await Booking.findByIdAndUpdate(booking._id, { ...cal, calendarSynced:true });
    await WhatsAppSession.deleteOne({ phone:session.phone });
    return adapter.sendText(session.phone, MSG.confirmationSummary(booking, doc.nameAr||doc.nameEn, session.data.callTime));
  } catch (err) {
    if (err.code===11000) return adapter.sendText(session.phone, MSG.slotTaken);
    console.error('Booking error:',err);
    return adapter.sendText(session.phone, MSG.error);
  }
}

module.exports = { processMessage };
