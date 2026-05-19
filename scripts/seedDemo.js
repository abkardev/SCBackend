// /**
//  * SmartClinic — Demo Data Seeder
//  * ─────────────────────────────────────────────────────────────
//  * Run:  node seed.js
//  * Reset and re-seed:  node seed.js --reset
//  *
//  * Creates:ccc
//  *   • 1 Superadmin + 2 Admin accounts
//  *   • 5 Doctors (bilingual, realistic Saudi clinic)
//  *   • 120+ Bookings spread across past 90 days + next 30 days
//  *   • 3 Blocked slots
//  *   • 2 Holidays (Friday weekly + Eid date)
//  *   • 4 Offers with images (base64 placeholder)
//  *   • Audit log entries
//  * ─────────────────────────────────────────────────────────────
//  */

// require('dotenv').config();
// const mongoose = require('mongoose');
// const bcrypt   = require('bcryptjs');

// // ── Models ────────────────────────────────────────────────────
// const User        = require('./../models/User');
// const Doctor      = require('./../models/Doctor');
// const Booking     = require('./../models/Booking');
// const BlockedSlot = require('./../models/BlockedSlot');
// const Holiday     = require('./../models/Holiday');
// const Offer       = require('./../models/Offer');
// const AuditLog    = require('./../models/AuditLog');

// // ── Helpers ───────────────────────────────────────────────────
// const RESET = process.argv.includes('--reset');

// function dateOffset(days) {
//   const d = new Date();
//   d.setDate(d.getDate() + days);
//   return d.toISOString().split('T')[0];
// }

// function randomFrom(arr) {
//   return arr[Math.floor(Math.random() * arr.length)];
// }

// function randomInt(min, max) {
//   return Math.floor(Math.random() * (max - min + 1)) + min;
// }

// // Generate a simple 40×40 SVG placeholder as base64
// // (simulates an offer image without needing real files)
// function generateOfferImageBase64(bgColor, emoji, label) {
//   const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240">
//   <rect width="400" height="240" fill="${bgColor}" rx="16"/>
//   <text x="200" y="110" text-anchor="middle" font-size="60">${emoji}</text>
//   <text x="200" y="160" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="bold" fill="white">${label}</text>
// </svg>`;
//   return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
// }

// // ── Static demo data ──────────────────────────────────────────

// const USERS_DATA = [
//   {
//     name:  'Ahmed Al-Rashidi',
//     email: 'admin@smartclinic.sa',
//     password: 'Admin@SmartClinic2024',
//     role:   'superadmin',
//     status: 'approved',
//   },
//   {
//     name:  'Sarah Al-Qahtani',
//     email: 'sarah@smartclinic.sa',
//     password: 'Admin@SmartClinic2024',
//     role:   'admin',
//     status: 'approved',
//   },
//   {
//     name:  'Mohammed Al-Ghamdi',
//     email: 'mohammed@smartclinic.sa',
//     password: 'Admin@SmartClinic2024',
//     role:   'admin',
//     status: 'approved',
//   },
// ];

// const DOCTORS_DATA = [
//   {
//     nameEn: 'Khalid Al-Zahrani',
//     nameAr: 'خالد الزهراني',
//     specialtyEn: 'Cardiology',
//     specialtyAr: 'أمراض القلب',
//     phone: '+966501234567',
//     email: 'dr.khalid@smartclinic.sa',
//     calendarId: 'primary',
//     workingHours: { start: '09:00', end: '17:00' },
//     workingDays: [0, 1, 2, 3, 4],
//     slotDuration: 30,
//     breakTime: { enabled: true, start: '13:00', end: '14:00', duration: 60 },
//     isActive: true,
//   },
//   {
//     nameEn: 'Fatimah Al-Shehri',
//     nameAr: 'فاطمة الشهري',
//     specialtyEn: 'Dermatology',
//     specialtyAr: 'الأمراض الجلدية',
//     phone: '+966502345678',
//     email: 'dr.fatimah@smartclinic.sa',
//     calendarId: 'primary',
//     workingHours: { start: '10:00', end: '18:00' },
//     workingDays: [0, 1, 2, 3, 4],
//     slotDuration: 30,
//     breakTime: { enabled: true, start: '14:00', end: '15:00', duration: 60 },
//     isActive: true,
//   },
//   {
//     nameEn: 'Omar Al-Otaibi',
//     nameAr: 'عمر العتيبي',
//     specialtyEn: 'Orthopedics',
//     specialtyAr: 'جراحة العظام',
//     phone: '+966503456789',
//     email: 'dr.omar@smartclinic.sa',
//     calendarId: 'primary',
//     workingHours: { start: '08:00', end: '16:00' },
//     workingDays: [0, 1, 2, 3, 4],
//     slotDuration: 45,
//     breakTime: { enabled: true, start: '12:00', end: '13:00', duration: 60 },
//     isActive: true,
//   },
//   {
//     nameEn: 'Noura Al-Dosari',
//     nameAr: 'نورة الدوسري',
//     specialtyEn: 'Pediatrics',
//     specialtyAr: 'طب الأطفال',
//     phone: '+966504567890',
//     email: 'dr.noura@smartclinic.sa',
//     calendarId: 'primary',
//     workingHours: { start: '09:00', end: '17:00' },
//     workingDays: [0, 1, 2, 3, 4, 6],
//     slotDuration: 30,
//     breakTime: { enabled: false, start: '13:00', end: '14:00', duration: 60 },
//     isActive: true,
//   },
//   {
//     nameEn: 'Youssef Al-Malki',
//     nameAr: 'يوسف المالكي',
//     specialtyEn: 'General Medicine',
//     specialtyAr: 'طب عام',
//     phone: '+966505678901',
//     email: 'dr.youssef@smartclinic.sa',
//     calendarId: 'primary',
//     workingHours: { start: '08:00', end: '20:00' },
//     workingDays: [0, 1, 2, 3, 4, 6],
//     slotDuration: 20,
//     breakTime: { enabled: true, start: '13:30', end: '14:30', duration: 60 },
//     isActive: true,
//   },
// ];

// const PATIENT_NAMES_AR = [
//   'عبدالله العمري', 'نورة السلمي', 'محمد الحربي', 'سارة الأحمدي',
//   'فيصل القحطاني', 'ريم الشهري', 'خالد البقمي', 'هند الغامدي',
//   'عمر الزهراني', 'منى العسيري', 'أحمد الرشيدي', 'لمياء الدوسري',
//   'سلطان الجعفري', 'وفاء الحازمي', 'بندر العنزي', 'دانة المطيري',
//   'ناصر الرويلي', 'شيماء العتيبي', 'طارق الأصمري', 'أميرة الثبيتي',
//   'ماجد السبيعي', 'رهف المالكي', 'عادل الشمري', 'جواهر البلوي',
//   'يحيى الحارثي', 'أسماء العمري', 'راشد المرزوقي', 'حصة القرني',
// ];

// const PATIENT_PHONES = [
//   '+966501111111', '+966502222222', '+966503333333', '+966504444444',
//   '+966505555555', '+966506666666', '+966507777777', '+966508888888',
//   '+966509999999', '+966500000000', '+966511111111', '+966512222222',
//   '+966513333333', '+966514444444', '+966515555555', '+966516666666',
//   '+966517777777', '+966518888888', '+966519999999', '+966520000000',
//   '+966521111111', '+966522222222', '+966523333333', '+966524444444',
//   '+966525555555', '+966526666666', '+966527777777', '+966528888888',
// ];

// const SERVICES = [
//   'General Consultation',
//   'Follow-up',
//   'Specialist Visit',
//   'Lab Results Review',
//   'Prescription Renewal',
// ];

// const STATUSES = ['pending', 'confirmed', 'completed', 'completed', 'completed', 'no-show', 'cancelled'];
// const SOURCES  = ['whatsapp', 'whatsapp', 'whatsapp', 'instagram', 'dashboard'];

// const TIMES_30MIN = [
//   '09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30',
//   '14:00','14:30','15:00','15:30','16:00','16:30',
// ];
// const TIMES_45MIN = ['09:00','09:45','10:30','11:15','12:00','13:00','13:45','14:30','15:15'];
// const TIMES_20MIN = [
//   '08:00','08:20','08:40','09:00','09:20','09:40','10:00','10:20','10:40',
//   '11:00','11:20','11:40','14:30','14:50','15:10','15:30','15:50',
// ];

// const NOTES_POOL = [
//   'Patient reports chest pain on exertion',
//   'Follow-up after last week\'s visit',
//   'Routine check-up requested',
//   'Lab results to be reviewed',
//   'Patient needs prescription renewal',
//   'First visit to the clinic',
//   'Referred by Dr. Al-Zahrani',
//   'Patient travelling next week — needs prescription in advance',
//   null, null, null, // most bookings have no notes
// ];

// // ── Main seed function ────────────────────────────────────────
// async function seed() {
//   console.log('\n🌱 SmartClinic Demo Seeder\n' + '─'.repeat(50));

//   // Connect
//   await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartclinic-claude-v10-final');
//   console.log('✅ MongoDB connected');

//   // ── RESET ──
//   if (RESET) {
//     console.log('\n🗑️  Resetting all collections...');
//     await Promise.all([
//       User.deleteMany({}),
//       Doctor.deleteMany({}),
//       Booking.deleteMany({}),
//       BlockedSlot.deleteMany({}),
//       Holiday.deleteMany({}),
//       Offer.deleteMany({}),
//       AuditLog.deleteMany({}),
//     ]);
//     console.log('   Collections cleared.');
//   }

//   // ── USERS ──
//   console.log('\n👤 Creating users...');
//   const users = [];
//   for (const u of USERS_DATA) {
//     const exists = await User.findOne({ email: u.email });
//     if (exists) { users.push(exists); console.log(`   ⚠️  ${u.email} already exists — skipped`); continue; }
//     const hashed = await bcrypt.hash(u.password, 12);
//     const user = await User.create({ ...u, password: hashed });
//     users.push(user);
//     console.log(`   ✅ ${u.role.padEnd(11)} ${u.email}`);
//   }
//   const superadmin = users[0];

//   // ── DOCTORS ──
//   console.log('\n👨‍⚕️ Creating doctors...');
//   const doctors = [];
//   for (const d of DOCTORS_DATA) {
//     const exists = await Doctor.findOne({ email: d.email });
//     if (exists) { doctors.push(exists); console.log(`   ⚠️  Dr. ${d.nameEn} already exists — skipped`); continue; }
//     const doc = await Doctor.create(d);
//     doctors.push(doc);
//     console.log(`   ✅ Dr. ${d.nameEn} (${d.specialtyEn})`);
//   }

//   // ── BOOKINGS ──
//   console.log('\n📅 Creating bookings (120+ entries)...');

//   const getTimesForDoc = (doc) => {
//     if (doc.slotDuration === 45) return TIMES_45MIN;
//     if (doc.slotDuration === 20) return TIMES_20MIN;
//     return TIMES_30MIN;
//   };

//   // Distribute bookings: past 90 days (historical) + next 30 days (upcoming)
//   const bookingsCreated = [];
//   const usedSlots = new Set(); // track doctorId+date+time to avoid duplicates

//   // Past bookings — 90 days back, denser
//   for (let daysBack = 90; daysBack >= 1; daysBack--) {
//     const date = dateOffset(-daysBack);
//     const dayOfWeek = new Date(date).getDay();
//     if (dayOfWeek === 5) continue; // skip Friday (holiday)

//     const numBookingsToday = randomInt(0, 6);
//     for (let b = 0; b < numBookingsToday; b++) {
//       const doc    = randomFrom(doctors);
//       const times  = getTimesForDoc(doc);
//       const time   = randomFrom(times);
//       const slotKey = `${doc._id}-${date}-${time}`;
//       if (usedSlots.has(slotKey)) continue;
//       usedSlots.add(slotKey);

//       // Past bookings skew toward completed/no-show
//       const pastStatuses = ['completed','completed','completed','completed','no-show','cancelled'];
//       bookingsCreated.push({
//         name:     randomFrom(PATIENT_NAMES_AR),
//         phone:    randomFrom(PATIENT_PHONES),
//         service:  randomFrom(SERVICES),
//         date,
//         time,
//         status:   randomFrom(pastStatuses),
//         doctorId: doc._id,
//         source:   randomFrom(SOURCES),
//         notes:    randomFrom(NOTES_POOL),
//         calendarSynced: false,
//       });
//     }
//   }

//   // Today's bookings — show a busy day
//   const today = dateOffset(0);
//   const todayDay = new Date(today).getDay();
//   if (todayDay !== 5) {
//     for (const doc of doctors) {
//       const times = getTimesForDoc(doc);
//       const todayTimes = times.slice(0, randomInt(3, 6));
//       for (const time of todayTimes) {
//         const slotKey = `${doc._id}-${today}-${time}`;
//         if (usedSlots.has(slotKey)) continue;
//         usedSlots.add(slotKey);
//         bookingsCreated.push({
//           name:     randomFrom(PATIENT_NAMES_AR),
//           phone:    randomFrom(PATIENT_PHONES),
//           service:  randomFrom(SERVICES),
//           date:     today,
//           time,
//           status:   randomFrom(['confirmed', 'confirmed', 'pending']),
//           doctorId: doc._id,
//           source:   randomFrom(SOURCES),
//           notes:    randomFrom(NOTES_POOL),
//           calendarSynced: false,
//         });
//       }
//     }
//   }

//   // Future bookings — next 30 days, sparser
//   for (let daysAhead = 1; daysAhead <= 30; daysAhead++) {
//     const date = dateOffset(daysAhead);
//     const dayOfWeek = new Date(date).getDay();
//     if (dayOfWeek === 5) continue; // skip Friday

//     const numBookingsToday = randomInt(0, 4);
//     for (let b = 0; b < numBookingsToday; b++) {
//       const doc    = randomFrom(doctors);
//       const times  = getTimesForDoc(doc);
//       const time   = randomFrom(times);
//       const slotKey = `${doc._id}-${date}-${time}`;
//       if (usedSlots.has(slotKey)) continue;
//       usedSlots.add(slotKey);

//       bookingsCreated.push({
//         name:     randomFrom(PATIENT_NAMES_AR),
//         phone:    randomFrom(PATIENT_PHONES),
//         service:  randomFrom(SERVICES),
//         date,
//         time,
//         status:   randomFrom(['confirmed', 'confirmed', 'confirmed', 'pending']),
//         doctorId: doc._id,
//         source:   randomFrom(SOURCES),
//         notes:    randomFrom(NOTES_POOL),
//         calendarSynced: false,
//       });
//     }
//   }

//   // Insert in batches (insertMany handles duplicates gracefully with ordered:false)
//   try {
//     const inserted = await Booking.insertMany(bookingsCreated, { ordered: false });
//     console.log(`   ✅ ${inserted.length} bookings created`);
//   } catch (err) {
//     // Some duplicates may slip through — count successful ones
//     const count = await Booking.countDocuments();
//     console.log(`   ✅ ~${count} bookings in DB (some duplicates skipped)`);
//   }

//   // ── BLOCKED SLOTS ──
//   console.log('\n🔒 Creating blocked slots...');
//   const blockedData = [
//     {
//       doctorId: doctors[0]._id,
//       date: dateOffset(3),
//       time: null,
//       reason: 'Medical conference',
//       isWholeDay: true,
//       blockedBy: superadmin._id,
//     },
//     {
//       doctorId: doctors[1]._id,
//       date: dateOffset(7),
//       time: '14:00',
//       reason: 'Private meeting',
//       isWholeDay: false,
//       blockedBy: superadmin._id,
//     },
//     {
//       doctorId: doctors[2]._id,
//       date: dateOffset(10),
//       time: '09:00',
//       reason: 'Hospital rounds',
//       isWholeDay: false,
//       blockedBy: superadmin._id,
//     },
//   ];
//   for (const bs of blockedData) {
//     const exists = await BlockedSlot.findOne({ doctorId: bs.doctorId, date: bs.date, time: bs.time });
//     if (!exists) {
//       await BlockedSlot.create(bs);
//       console.log(`   ✅ Blocked: Dr. ${doctors.find(d=>d._id.toString()===bs.doctorId.toString()).nameEn} on ${bs.date} ${bs.isWholeDay ? '(whole day)' : bs.time}`);
//     } else {
//       console.log(`   ⚠️  Already blocked — skipped`);
//     }
//   }

//   // ── HOLIDAYS ──
//   console.log('\n🗓️  Creating holidays...');
//   const holidaysData = [
//     {
//       type: 'weekly',
//       dayOfWeek: 5, // Friday
//       nameEn: 'Friday Weekly Holiday',
//       nameAr: 'عطلة الجمعة الأسبوعية',
//       applyToAll: true,
//       createdBy: superadmin._id,
//     },
//     {
//       type: 'date',
//       date: dateOffset(20), // ~20 days from now
//       nameEn: 'Eid Al-Fitr',
//       nameAr: 'عيد الفطر المبارك',
//       applyToAll: true,
//       createdBy: superadmin._id,
//     },
//     {
//       type: 'date',
//       date: '2025-09-23',
//       nameEn: 'Saudi National Day',
//       nameAr: 'اليوم الوطني السعودي',
//       applyToAll: true,
//       createdBy: superadmin._id,
//     },
//   ];
//   for (const h of holidaysData) {
//     const query = h.type === 'weekly'
//       ? { type: 'weekly', dayOfWeek: h.dayOfWeek }
//       : { type: 'date', date: h.date };
//     const exists = await Holiday.findOne(query);
//     if (!exists) {
//       await Holiday.create(h);
//       console.log(`   ✅ Holiday: ${h.nameEn} (${h.type})`);
//     } else {
//       console.log(`   ⚠️  ${h.nameEn} already exists — skipped`);
//     }
//   }

//   // ── OFFERS ──
//   console.log('\n🎁 Creating offers...');
//   const offersData = [
//     {
//       titleEn:       'Welcome Offer — 20% Off First Visit',
//       titleAr:       '🎉 عرض الترحيب — خصم 20% على الزيارة الأولى',
//       descriptionEn: 'Book your first consultation and enjoy 20% off. Valid for all specialties.',
//       descriptionAr: 'احجز استشارتك الأولى واستمتع بخصم 20%. ساري على جميع التخصصات.',
//       code:          'FIRST20',
//       expiresAt:     new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
//       isActive:      true,
//       imageBase64:   generateOfferImageBase64('#0A6EBD', '🎉', 'خصم 20%'),
//       createdBy:     superadmin._id,
//     },
//     {
//       titleEn:       'Family Package — 3 for 2',
//       titleAr:       '👨‍👩‍👧 عرض العائلة — 3 بسعر 2',
//       descriptionEn: 'Book for 3 family members and pay for only 2. This month only.',
//       descriptionAr: 'احجز لثلاثة أفراد من عائلتك وادفع ثمن اثنين فقط. هذا الشهر فقط!',
//       code:          'FAMILY3',
//       expiresAt:     new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
//       isActive:      true,
//       imageBase64:   generateOfferImageBase64('#10B981', '👨‍👩‍👧', 'عرض العائلة'),
//       createdBy:     superadmin._id,
//     },
//     {
//       titleEn:       'Comprehensive Health Check — 15% Off',
//       titleAr:       '🩺 فحص صحي شامل — خصم 15%',
//       descriptionEn: 'Full health screening package at a special discounted price.',
//       descriptionAr: 'باقة الفحص الصحي الشامل بسعر مخفض خاص لهذا الشهر.',
//       code:          'CHECK15',
//       expiresAt:     new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
//       isActive:      true,
//       imageBase64:   generateOfferImageBase64('#8B5CF6', '🩺', 'خصم 15%'),
//       createdBy:     superadmin._id,
//     },
//     {
//       titleEn:       'Ramadan Special — Free Follow-up',
//       titleAr:       '🌙 عرض رمضان — متابعة مجانية',
//       descriptionEn: 'Book during Ramadan and receive your follow-up appointment at no extra cost.',
//       descriptionAr: 'احجز خلال شهر رمضان المبارك واحصل على زيارة المتابعة مجاناً.',
//       code:          'RAMADAN',
//       expiresAt:     new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
//       isActive:      false, // inactive — shows admin can toggle
//       imageBase64:   generateOfferImageBase64('#F59E0B', '🌙', 'عرض رمضان'),
//       createdBy:     superadmin._id,
//     },
//   ];

//   for (const offer of offersData) {
//     const exists = await Offer.findOne({ code: offer.code });
//     if (!exists) {
//       await Offer.create(offer);
//       console.log(`   ✅ Offer: ${offer.titleEn} (${offer.isActive ? 'active' : 'inactive'})`);
//     } else {
//       console.log(`   ⚠️  Offer ${offer.code} already exists — skipped`);
//     }
//   }

//   // ── AUDIT LOGS ──
//   console.log('\n📋 Creating sample audit logs...');
//   const auditEntries = [
//     { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'CREATE_DOCTOR', entity: 'Doctor', details: { doctorName: 'Khalid Al-Zahrani', specialtyEn: 'Cardiology' }, ip: '192.168.1.1', status: 'success' },
//     { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'CREATE_DOCTOR', entity: 'Doctor', details: { doctorName: 'Fatimah Al-Shehri', specialtyEn: 'Dermatology' }, ip: '192.168.1.1', status: 'success' },
//     { userId: users[1]?._id || superadmin._id, userName: 'Sarah Al-Qahtani', userEmail: 'sarah@smartclinic.sa', action: 'UPDATE_USER_STATUS', entity: 'User', details: { status: 'approved', targetUser: 'mohammed@smartclinic.sa' }, ip: '192.168.1.2', status: 'success' },
//     { userId: users[1]?._id || superadmin._id, userName: 'Sarah Al-Qahtani', userEmail: 'sarah@smartclinic.sa', action: 'CREATE_OFFER', entity: 'Offer', details: { titleEn: 'Welcome Offer — 20% Off First Visit' }, ip: '192.168.1.2', status: 'success' },
//     { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'CREATE_HOLIDAY', entity: 'Holiday', details: { type: 'weekly', dayOfWeek: 5 }, ip: '192.168.1.1', status: 'success' },
//     { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'BLOCK_SLOT', entity: 'BlockedSlot', details: { reason: 'Medical conference', isWholeDay: true }, ip: '192.168.1.1', status: 'success' },
//     { userId: users[1]?._id || superadmin._id, userName: 'Sarah Al-Qahtani', userEmail: 'sarah@smartclinic.sa', action: 'UPDATE_USER_ROLE', entity: 'User', details: { role: 'admin', targetUser: 'mohammed@smartclinic.sa' }, ip: '192.168.1.2', status: 'success' },
//     { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'SYNC_GOOGLE', entity: 'Doctor', details: { synced: 3 }, ip: '192.168.1.1', status: 'success' },
//     { userId: users[2]?._id || superadmin._id, userName: 'Mohammed Al-Ghamdi', userEmail: 'mohammed@smartclinic.sa', action: 'UPDATE_BOOKING', entity: 'Booking', details: { status: 'confirmed' }, ip: '192.168.1.3', status: 'success' },
//     { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'CREATE_HOLIDAY', entity: 'Holiday', details: { type: 'date', nameEn: 'Saudi National Day' }, ip: '192.168.1.1', status: 'success' },
//   ];

//   // Spread audit logs over past 30 days
//   for (let i = 0; i < auditEntries.length; i++) {
//     const entry = auditEntries[i];
//     const daysBack = Math.floor((auditEntries.length - i) * 2.5);
//     const createdAt = new Date();
//     createdAt.setDate(createdAt.getDate() - daysBack);
//     await AuditLog.create({ ...entry, createdAt });
//     console.log(`   ✅ Log: ${entry.action} by ${entry.userName}`);
//   }

//   // ── SUMMARY ──
//   const counts = await Promise.all([
//     User.countDocuments(),
//     Doctor.countDocuments(),
//     Booking.countDocuments(),
//     BlockedSlot.countDocuments(),
//     Holiday.countDocuments(),
//     Offer.countDocuments(),
//     AuditLog.countDocuments(),
//   ]);

//   console.log('\n' + '═'.repeat(50));
//   console.log('✅ SEEDING COMPLETE\n');
//   console.log('📊 Database Summary:');
//   console.log(`   👤 Users:          ${counts[0]}`);
//   console.log(`   👨‍⚕️ Doctors:        ${counts[1]}`);
//   console.log(`   📅 Bookings:       ${counts[2]}`);
//   console.log(`   🔒 Blocked slots:  ${counts[3]}`);
//   console.log(`   🗓️  Holidays:       ${counts[4]}`);
//   console.log(`   🎁 Offers:         ${counts[5]}`);
//   console.log(`   📋 Audit logs:     ${counts[6]}`);
//   console.log('\n🔑 Login Credentials:');
//   console.log('   Super Admin:  admin@smartclinic.sa');
//   console.log('   Admin:        sarah@smartclinic.sa');
//   console.log('   Admin:        mohammed@smartclinic.sa');
//   console.log('   Password:     Admin@SmartClinic2024\n');
//   console.log('   ⚠️  Change passwords before sharing with client!\n');
//   console.log('═'.repeat(50) + '\n');

//   await mongoose.disconnect();
// }

// seed().catch(err => {
//   console.error('\n❌ Seeder error:', err.message);
//   process.exit(1);
// });

/**
 * SmartClinic — Demo Data Seeder
 * ─────────────────────────────────────────────────────────────
 * Run:  node seed.js
 * Reset and re-seed:  node seed.js --reset
 *
 * Creates:
 *   • 1 Superadmin + 2 Admin accounts
 *   • 5 Doctors (bilingual, realistic Saudi clinic)
 *   • 120+ Bookings spread across past 90 days + next 30 days
 *   • 3 Blocked slots
 *   • 2 Holidays (Friday weekly + Eid date)
 *   • 4 Offers with images (base64 placeholder)
 *   • Audit log entries
 * ─────────────────────────────────────────────────────────────
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

// ── Models ────────────────────────────────────────────────────
const User        = require('./../models/User');
const Doctor      = require('./../models/Doctor');
const Booking     = require('./../models/Booking');
const BlockedSlot = require('./../models/BlockedSlot');
const Holiday     = require('./../models/Holiday');
const Offer       = require('./../models/Offer');
const AuditLog    = require('./../models/AuditLog');

// ── Helpers ───────────────────────────────────────────────────
const RESET = process.argv.includes('--reset');

function dateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Generate a simple 40×40 SVG placeholder as base64
// (simulates an offer image without needing real files)
function generateOfferImageBase64(bgColor, emoji, label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240">
  <rect width="400" height="240" fill="${bgColor}" rx="16"/>
  <text x="200" y="110" text-anchor="middle" font-size="60">${emoji}</text>
  <text x="200" y="160" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="bold" fill="white">${label}</text>
</svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
}

// ── Static demo data ──────────────────────────────────────────

const USERS_DATA = [
  {
    name:  'Ahmed Al-Rashidi',
    email: 'admin@smartclinic.sa',
    password: 'Admin@SmartClinic2024',
    role:   'superadmin',
    status: 'approved',
  },
  {
    name:  'Sarah Al-Qahtani',
    email: 'sarah@smartclinic.sa',
    password: 'Admin@SmartClinic2024',
    role:   'admin',
    status: 'approved',
  },
  {
    name:  'Mohammed Al-Ghamdi',
    email: 'mohammed@smartclinic.sa',
    password: 'Admin@SmartClinic2024',
    role:   'admin',
    status: 'approved',
  },
];

const DOCTORS_DATA = [
  {
    nameEn: 'Khalid Al-Zahrani',
    nameAr: 'خالد الزهراني',
    specialtyEn: 'Cardiology',
    specialtyAr: 'أمراض القلب',
    phone: '+966501234567',
    email: 'dr.khalid@smartclinic.sa',
    calendarId: 'primary',
    workingHours: { start: '09:00', end: '17:00' },
    workingDays: [0, 1, 2, 3, 4],
    slotDuration: 30,
    breakTime: { enabled: true, start: '13:00', end: '14:00', duration: 60 },
    isActive: true,
  },
  {
    nameEn: 'Fatimah Al-Shehri',
    nameAr: 'فاطمة الشهري',
    specialtyEn: 'Dermatology',
    specialtyAr: 'الأمراض الجلدية',
    phone: '+966502345678',
    email: 'dr.fatimah@smartclinic.sa',
    calendarId: 'primary',
    workingHours: { start: '10:00', end: '18:00' },
    workingDays: [0, 1, 2, 3, 4],
    slotDuration: 30,
    breakTime: { enabled: true, start: '14:00', end: '15:00', duration: 60 },
    isActive: true,
  },
  {
    nameEn: 'Omar Al-Otaibi',
    nameAr: 'عمر العتيبي',
    specialtyEn: 'Orthopedics',
    specialtyAr: 'جراحة العظام',
    phone: '+966503456789',
    email: 'dr.omar@smartclinic.sa',
    calendarId: 'primary',
    workingHours: { start: '08:00', end: '16:00' },
    workingDays: [0, 1, 2, 3, 4],
    slotDuration: 45,
    breakTime: { enabled: true, start: '12:00', end: '13:00', duration: 60 },
    isActive: true,
  },
  {
    nameEn: 'Noura Al-Dosari',
    nameAr: 'نورة الدوسري',
    specialtyEn: 'Pediatrics',
    specialtyAr: 'طب الأطفال',
    phone: '+966504567890',
    email: 'dr.noura@smartclinic.sa',
    calendarId: 'primary',
    workingHours: { start: '09:00', end: '17:00' },
    workingDays: [0, 1, 2, 3, 4, 6],
    slotDuration: 30,
    breakTime: { enabled: false, start: '13:00', end: '14:00', duration: 60 },
    isActive: true,
  },
  {
    nameEn: 'Youssef Al-Malki',
    nameAr: 'يوسف المالكي',
    specialtyEn: 'General Medicine',
    specialtyAr: 'طب عام',
    phone: '+966505678901',
    email: 'dr.youssef@smartclinic.sa',
    calendarId: 'primary',
    workingHours: { start: '08:00', end: '20:00' },
    workingDays: [0, 1, 2, 3, 4, 6],
    slotDuration: 20,
    breakTime: { enabled: true, start: '13:30', end: '14:30', duration: 60 },
    isActive: true,
  },
];

const PATIENT_NAMES_AR = [
  'عبدالله العمري', 'نورة السلمي', 'محمد الحربي', 'سارة الأحمدي',
  'فيصل القحطاني', 'ريم الشهري', 'خالد البقمي', 'هند الغامدي',
  'عمر الزهراني', 'منى العسيري', 'أحمد الرشيدي', 'لمياء الدوسري',
  'سلطان الجعفري', 'وفاء الحازمي', 'بندر العنزي', 'دانة المطيري',
  'ناصر الرويلي', 'شيماء العتيبي', 'طارق الأصمري', 'أميرة الثبيتي',
  'ماجد السبيعي', 'رهف المالكي', 'عادل الشمري', 'جواهر البلوي',
  'يحيى الحارثي', 'أسماء العمري', 'راشد المرزوقي', 'حصة القرني',
];

const PATIENT_PHONES = [
  '+966501111111', '+966502222222', '+966503333333', '+966504444444',
  '+966505555555', '+966506666666', '+966507777777', '+966508888888',
  '+966509999999', '+966500000000', '+966511111111', '+966512222222',
  '+966513333333', '+966514444444', '+966515555555', '+966516666666',
  '+966517777777', '+966518888888', '+966519999999', '+966520000000',
  '+966521111111', '+966522222222', '+966523333333', '+966524444444',
  '+966525555555', '+966526666666', '+966527777777', '+966528888888',
];

const SERVICES = [
  'General Consultation',
  'Follow-up',
  'Specialist Visit',
  'Lab Results Review',
  'Prescription Renewal',
];

const STATUSES = ['pending', 'confirmed', 'completed', 'completed', 'completed', 'no-show', 'cancelled'];
const SOURCES  = ['whatsapp', 'whatsapp', 'whatsapp', 'instagram', 'dashboard'];

const TIMES_30MIN = [
  '09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30',
  '14:00','14:30','15:00','15:30','16:00','16:30',
];
const TIMES_45MIN = ['09:00','09:45','10:30','11:15','12:00','13:00','13:45','14:30','15:15'];
const TIMES_20MIN = [
  '08:00','08:20','08:40','09:00','09:20','09:40','10:00','10:20','10:40',
  '11:00','11:20','11:40','14:30','14:50','15:10','15:30','15:50',
];

const NOTES_POOL = [
  'Patient reports chest pain on exertion',
  'Follow-up after last week\'s visit',
  'Routine check-up requested',
  'Lab results to be reviewed',
  'Patient needs prescription renewal',
  'First visit to the clinic',
  'Referred by Dr. Al-Zahrani',
  'Patient travelling next week — needs prescription in advance',
  null, null, null, // most bookings have no notes,
];

// ── Main seed function ────────────────────────────────────────
async function seed() {
  console.log('\n🌱 SmartClinic Demo Seeder\n' + '─'.repeat(50));

  // Connect
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartclinic-claude-v10-final');
  console.log('✅ MongoDB connected');

  // ── RESET ──
  if (RESET) {
    console.log('\n🗑️  Resetting all collections...');
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Booking.deleteMany({}),
      BlockedSlot.deleteMany({}),
      Holiday.deleteMany({}),
      Offer.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);
    console.log('   Collections cleared.');
  }

  // ── USERS ──
  console.log('\n👤 Creating users...');
  const users = [];
  for (const u of USERS_DATA) {
    const exists = await User.findOne({ email: u.email });
    if (exists) { 
      users.push(exists); 
      console.log(`   ⚠️  ${u.email} already exists — skipped`); 
      continue; 
    }
    
    // Let the pre-save hook handle hashing (no manual hashing here)
    const user = await User.create({
      ...u,
      password: u.password // This will be hashed by the pre-save hook
    });
    
    users.push(user);
    console.log(`   ✅ ${u.role.padEnd(11)} ${u.email}`);
  }
  const superadmin = users[0];

  // ── DOCTORS ──
  console.log('\n👨‍⚕️ Creating doctors...');
  const doctors = [];
  for (const d of DOCTORS_DATA) {
    const exists = await Doctor.findOne({ email: d.email });
    if (exists) { 
      doctors.push(exists); 
      console.log(`   ⚠️  Dr. ${d.nameEn} already exists — skipped`); 
      continue; 
    }
    const doc = await Doctor.create(d);
    doctors.push(doc);
    console.log(`   ✅ Dr. ${d.nameEn} (${d.specialtyEn})`);
  }

  // ── BOOKINGS ──
  console.log('\n📅 Creating bookings (120+ entries)...');

  const getTimesForDoc = (doc) => {
    if (doc.slotDuration === 45) return TIMES_45MIN;
    if (doc.slotDuration === 20) return TIMES_20MIN;
    return TIMES_30MIN;
  };

  // Distribute bookings: past 90 days (historical) + next 30 days (upcoming)
  const bookingsCreated = [];
  const usedSlots = new Set(); // track doctorId+date+time to avoid duplicates

  // Past bookings — 90 days back, denser
  for (let daysBack = 90; daysBack >= 1; daysBack--) {
    const date = dateOffset(-daysBack);
    const dayOfWeek = new Date(date).getDay();
    if (dayOfWeek === 5) continue; // skip Friday (holiday)

    const numBookingsToday = randomInt(0, 6);
    for (let b = 0; b < numBookingsToday; b++) {
      const doc    = randomFrom(doctors);
      const times  = getTimesForDoc(doc);
      const time   = randomFrom(times);
      const slotKey = `${doc._id}-${date}-${time}`;
      if (usedSlots.has(slotKey)) continue;
      usedSlots.add(slotKey);

      // Past bookings skew toward completed/no-show
      const pastStatuses = ['completed','completed','completed','completed','no-show','cancelled'];
      bookingsCreated.push({
        name:     randomFrom(PATIENT_NAMES_AR),
        phone:    randomFrom(PATIENT_PHONES),
        service:  randomFrom(SERVICES),
        date,
        time,
        status:   randomFrom(pastStatuses),
        doctorId: doc._id,
        source:   randomFrom(SOURCES),
        notes:    randomFrom(NOTES_POOL),
        calendarSynced: false,
      });
    }
  }

  // Today's bookings — show a busy day
  const today = dateOffset(0);
  const todayDay = new Date(today).getDay();
  if (todayDay !== 5) {
    for (const doc of doctors) {
      const times = getTimesForDoc(doc);
      const todayTimes = times.slice(0, randomInt(3, 6));
      for (const time of todayTimes) {
        const slotKey = `${doc._id}-${today}-${time}`;
        if (usedSlots.has(slotKey)) continue;
        usedSlots.add(slotKey);
        bookingsCreated.push({
          name:     randomFrom(PATIENT_NAMES_AR),
          phone:    randomFrom(PATIENT_PHONES),
          service:  randomFrom(SERVICES),
          date:     today,
          time,
          status:   randomFrom(['confirmed', 'confirmed', 'pending']),
          doctorId: doc._id,
          source:   randomFrom(SOURCES),
          notes:    randomFrom(NOTES_POOL),
          calendarSynced: false,
        });
      }
    }
  }

  // Future bookings — next 30 days, sparser
  for (let daysAhead = 1; daysAhead <= 30; daysAhead++) {
    const date = dateOffset(daysAhead);
    const dayOfWeek = new Date(date).getDay();
    if (dayOfWeek === 5) continue; // skip Friday

    const numBookingsToday = randomInt(0, 4);
    for (let b = 0; b < numBookingsToday; b++) {
      const doc    = randomFrom(doctors);
      const times  = getTimesForDoc(doc);
      const time   = randomFrom(times);
      const slotKey = `${doc._id}-${date}-${time}`;
      if (usedSlots.has(slotKey)) continue;
      usedSlots.add(slotKey);

      bookingsCreated.push({
        name:     randomFrom(PATIENT_NAMES_AR),
        phone:    randomFrom(PATIENT_PHONES),
        service:  randomFrom(SERVICES),
        date,
        time,
        status:   randomFrom(['confirmed', 'confirmed', 'confirmed', 'pending']),
        doctorId: doc._id,
        source:   randomFrom(SOURCES),
        notes:    randomFrom(NOTES_POOL),
        calendarSynced: false,
      });
    }
  }

  // Insert in batches (insertMany handles duplicates gracefully with ordered:false)
  try {
    const inserted = await Booking.insertMany(bookingsCreated, { ordered: false });
    console.log(`   ✅ ${inserted.length} bookings created`);
  } catch (err) {
    // Some duplicates may slip through — count successful ones
    const count = await Booking.countDocuments();
    console.log(`   ✅ ~${count} bookings in DB (some duplicates skipped)`);
  }

  // ── BLOCKED SLOTS ──
  console.log('\n🔒 Creating blocked slots...');
  const blockedData = [
    {
      doctorId: doctors[0]._id,
      date: dateOffset(3),
      time: null,
      reason: 'Medical conference',
      isWholeDay: true,
      blockedBy: superadmin._id,
    },
    {
      doctorId: doctors[1]._id,
      date: dateOffset(7),
      time: '14:00',
      reason: 'Private meeting',
      isWholeDay: false,
      blockedBy: superadmin._id,
    },
    {
      doctorId: doctors[2]._id,
      date: dateOffset(10),
      time: '09:00',
      reason: 'Hospital rounds',
      isWholeDay: false,
      blockedBy: superadmin._id,
    },
  ];
  for (const bs of blockedData) {
    const exists = await BlockedSlot.findOne({ doctorId: bs.doctorId, date: bs.date, time: bs.time });
    if (!exists) {
      await BlockedSlot.create(bs);
      console.log(`   ✅ Blocked: Dr. ${doctors.find(d=>d._id.toString()===bs.doctorId.toString()).nameEn} on ${bs.date} ${bs.isWholeDay ? '(whole day)' : bs.time}`);
    } else {
      console.log(`   ⚠️  Already blocked — skipped`);
    }
  }

  // ── HOLIDAYS ──
  console.log('\n🗓️  Creating holidays...');
  const holidaysData = [
    {
      type: 'weekly',
      dayOfWeek: 5, // Friday
      nameEn: 'Friday Weekly Holiday',
      nameAr: 'عطلة الجمعة الأسبوعية',
      applyToAll: true,
      createdBy: superadmin._id,
    },
    {
      type: 'date',
      date: dateOffset(20), // ~20 days from now
      nameEn: 'Eid Al-Fitr',
      nameAr: 'عيد الفطر المبارك',
      applyToAll: true,
      createdBy: superadmin._id,
    },
    {
      type: 'date',
      date: '2025-09-23',
      nameEn: 'Saudi National Day',
      nameAr: 'اليوم الوطني السعودي',
      applyToAll: true,
      createdBy: superadmin._id,
    },
  ];
  for (const h of holidaysData) {
    const query = h.type === 'weekly'
      ? { type: 'weekly', dayOfWeek: h.dayOfWeek }
      : { type: 'date', date: h.date };
    const exists = await Holiday.findOne(query);
    if (!exists) {
      await Holiday.create(h);
      console.log(`   ✅ Holiday: ${h.nameEn} (${h.type})`);
    } else {
      console.log(`   ⚠️  ${h.nameEn} already exists — skipped`);
    }
  }

  // ── OFFERS ──
  console.log('\n🎁 Creating offers...');
  const offersData = [
    {
      titleEn:       'Welcome Offer — 20% Off First Visit',
      titleAr:       '🎉 عرض الترحيب — خصم 20% على الزيارة الأولى',
      descriptionEn: 'Book your first consultation and enjoy 20% off. Valid for all specialties.',
      descriptionAr: 'احجز استشارتك الأولى واستمتع بخصم 20%. ساري على جميع التخصصات.',
      code:          'FIRST20',
      expiresAt:     new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
      isActive:      true,
      imageBase64:   generateOfferImageBase64('#0A6EBD', '🎉', 'خصم 20%'),
      createdBy:     superadmin._id,
    },
    {
      titleEn:       'Family Package — 3 for 2',
      titleAr:       '👨‍👩‍👧 عرض العائلة — 3 بسعر 2',
      descriptionEn: 'Book for 3 family members and pay for only 2. This month only.',
      descriptionAr: 'احجز لثلاثة أفراد من عائلتك وادفع ثمن اثنين فقط. هذا الشهر فقط!',
      code:          'FAMILY3',
      expiresAt:     new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive:      true,
      imageBase64:   generateOfferImageBase64('#10B981', '👨‍👩‍👧', 'عرض العائلة'),
      createdBy:     superadmin._id,
    },
    {
      titleEn:       'Comprehensive Health Check — 15% Off',
      titleAr:       '🩺 فحص صحي شامل — خصم 15%',
      descriptionEn: 'Full health screening package at a special discounted price.',
      descriptionAr: 'باقة الفحص الصحي الشامل بسعر مخفض خاص لهذا الشهر.',
      code:          'CHECK15',
      expiresAt:     new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      isActive:      true,
      imageBase64:   generateOfferImageBase64('#8B5CF6', '🩺', 'خصم 15%'),
      createdBy:     superadmin._id,
    },
    {
      titleEn:       'Ramadan Special — Free Follow-up',
      titleAr:       '🌙 عرض رمضان — متابعة مجانية',
      descriptionEn: 'Book during Ramadan and receive your follow-up appointment at no extra cost.',
      descriptionAr: 'احجز خلال شهر رمضان المبارك واحصل على زيارة المتابعة مجاناً.',
      code:          'RAMADAN',
      expiresAt:     new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
      isActive:      false, // inactive — shows admin can toggle
      imageBase64:   generateOfferImageBase64('#F59E0B', '🌙', 'عرض رمضان'),
      createdBy:     superadmin._id,
    },
  ];

  for (const offer of offersData) {
    const exists = await Offer.findOne({ code: offer.code });
    if (!exists) {
      await Offer.create(offer);
      console.log(`   ✅ Offer: ${offer.titleEn} (${offer.isActive ? 'active' : 'inactive'})`);
    } else {
      console.log(`   ⚠️  Offer ${offer.code} already exists — skipped`);
    }
  }

  // ── AUDIT LOGS ──
  console.log('\n📋 Creating sample audit logs...');
  const auditEntries = [
    { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'CREATE_DOCTOR', entity: 'Doctor', details: { doctorName: 'Khalid Al-Zahrani', specialtyEn: 'Cardiology' }, ip: '192.168.1.1', status: 'success' },
    { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'CREATE_DOCTOR', entity: 'Doctor', details: { doctorName: 'Fatimah Al-Shehri', specialtyEn: 'Dermatology' }, ip: '192.168.1.1', status: 'success' },
    { userId: users[1]?._id || superadmin._id, userName: 'Sarah Al-Qahtani', userEmail: 'sarah@smartclinic.sa', action: 'UPDATE_USER_STATUS', entity: 'User', details: { status: 'approved', targetUser: 'mohammed@smartclinic.sa' }, ip: '192.168.1.2', status: 'success' },
    { userId: users[1]?._id || superadmin._id, userName: 'Sarah Al-Qahtani', userEmail: 'sarah@smartclinic.sa', action: 'CREATE_OFFER', entity: 'Offer', details: { titleEn: 'Welcome Offer — 20% Off First Visit' }, ip: '192.168.1.2', status: 'success' },
    { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'CREATE_HOLIDAY', entity: 'Holiday', details: { type: 'weekly', dayOfWeek: 5 }, ip: '192.168.1.1', status: 'success' },
    { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'BLOCK_SLOT', entity: 'BlockedSlot', details: { reason: 'Medical conference', isWholeDay: true }, ip: '192.168.1.1', status: 'success' },
    { userId: users[1]?._id || superadmin._id, userName: 'Sarah Al-Qahtani', userEmail: 'sarah@smartclinic.sa', action: 'UPDATE_USER_ROLE', entity: 'User', details: { role: 'admin', targetUser: 'mohammed@smartclinic.sa' }, ip: '192.168.1.2', status: 'success' },
    { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'SYNC_GOOGLE', entity: 'Doctor', details: { synced: 3 }, ip: '192.168.1.1', status: 'success' },
    { userId: users[2]?._id || superadmin._id, userName: 'Mohammed Al-Ghamdi', userEmail: 'mohammed@smartclinic.sa', action: 'UPDATE_BOOKING', entity: 'Booking', details: { status: 'confirmed' }, ip: '192.168.1.3', status: 'success' },
    { userId: superadmin._id, userName: 'Ahmed Al-Rashidi', userEmail: 'admin@smartclinic.sa', action: 'CREATE_HOLIDAY', entity: 'Holiday', details: { type: 'date', nameEn: 'Saudi National Day' }, ip: '192.168.1.1', status: 'success' },
  ];

  // Spread audit logs over past 30 days
  for (let i = 0; i < auditEntries.length; i++) {
    const entry = auditEntries[i];
    const daysBack = Math.floor((auditEntries.length - i) * 2.5);
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - daysBack);
    await AuditLog.create({ ...entry, createdAt });
    console.log(`   ✅ Log: ${entry.action} by ${entry.userName}`);
  }

  // ── SUMMARY ──
  const counts = await Promise.all([
    User.countDocuments(),
    Doctor.countDocuments(),
    Booking.countDocuments(),
    BlockedSlot.countDocuments(),
    Holiday.countDocuments(),
    Offer.countDocuments(),
    AuditLog.countDocuments(),
  ]);

  console.log('\n' + '═'.repeat(50));
  console.log('✅ SEEDING COMPLETE\n');
  console.log('📊 Database Summary:');
  console.log(`   👤 Users:          ${counts[0]}`);
  console.log(`   👨‍⚕️ Doctors:        ${counts[1]}`);
  console.log(`   📅 Bookings:       ${counts[2]}`);
  console.log(`   🔒 Blocked slots:  ${counts[3]}`);
  console.log(`   🗓️  Holidays:       ${counts[4]}`);
  console.log(`   🎁 Offers:         ${counts[5]}`);
  console.log(`   📋 Audit logs:     ${counts[6]}`);
  console.log('\n🔑 Login Credentials:');
  console.log('   Super Admin:  admin@smartclinic.sa');
  console.log('   Admin:        sarah@smartclinic.sa');
  console.log('   Admin:        mohammed@smartclinic.sa');
  console.log('   Password:     Admin@SmartClinic2024\n');
  console.log('   ⚠️  Change passwords before sharing with client!\n');
  console.log('═'.repeat(50) + '\n');

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('\n❌ Seeder error:', err.message);
  process.exit(1);
});