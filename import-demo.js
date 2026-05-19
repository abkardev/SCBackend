#!/usr/bin/env node
/**
 * SmartClinic — Demo Data Importer
 * ─────────────────────────────────────────────────────────
 * This script imports all demo data JSON files into MongoDB
 * WITHOUT needing npm install — uses only Node.js built-ins
 * plus the mongoose you already have.
 *
 * Usage:
 *   node import-demo.js            ← imports (keeps existing data)
 *   node import-demo.js --reset    ← drops all data first, then imports
 *
 * Run from: smartclinic/backend/
 * ─────────────────────────────────────────────────────────
 */

require('dotenv').config();
const path = require('path');
const fs   = require('fs');

const DEMO_DIR = path.join(__dirname, 'demo-data');
const RESET    = process.argv.includes('--reset');
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartclinic';

// ── Inline minimal MongoDB driver (uses mongoose which is in package.json) ──
async function run() {
  console.log('\n🌱  SmartClinic Demo Data Importer');
  console.log('─'.repeat(48));
  console.log('📡  Connecting to:', MONGO_URI, '\n');

  const mongoose = require('mongoose');
  await mongoose.connect(MONGO_URI);
  console.log('✅  MongoDB connected\n');

  const db = mongoose.connection.db;

  // Collection → filename mapping
  const COLLECTIONS = [
    { col: 'users',        file: 'users.json' },
    { col: 'doctors',      file: 'doctors.json' },
    { col: 'bookings',     file: 'bookings.json' },
    { col: 'blockedslots', file: 'blockedslots.json' },
    { col: 'holidays',     file: 'holidays.json' },
    { col: 'offers',       file: 'offers.json' },
    { col: 'auditlogs',    file: 'auditlogs.json' },
  ];

  // ── RESET ────────────────────────────────────────────────
  if (RESET) {
    console.log('🗑️   Resetting collections...');
    for (const { col } of COLLECTIONS) {
      try {
        await db.collection(col).drop();
        console.log(`   Dropped: ${col}`);
      } catch (e) { /* collection didn't exist — fine */ }
    }
    console.log('');
  }

  // ── IMPORT ───────────────────────────────────────────────
  let totalInserted = 0;

  for (const { col, file } of COLLECTIONS) {
    const filePath = path.join(DEMO_DIR, file);
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️   Skipping ${file} — file not found`);
      continue;
    }

    // Read NDJSON (one JSON object per line)
    const lines = fs.readFileSync(filePath, 'utf8')
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .map(l => {
        const obj = JSON.parse(l);
        // Convert Extended JSON $oid → ObjectId and $date → Date
        return convertExtJSON(obj);
      });

    if (lines.length === 0) {
      console.log(`⚠️   ${file} is empty — skipped`);
      continue;
    }

    try {
      const result = await db.collection(col).insertMany(lines, { ordered: false });
      console.log(`✅  ${col.padEnd(16)} ${result.insertedCount} records inserted`);
      totalInserted += result.insertedCount;
    } catch (err) {
      // BulkWriteError — some inserted, some duplicate
      const inserted = err.result?.nInserted || err.insertedCount || 0;
      const skipped  = lines.length - inserted;
      console.log(`✅  ${col.padEnd(16)} ${inserted} inserted, ${skipped} skipped (already exist)`);
      totalInserted += inserted;
    }
  }

  // ── Create indexes (important for compound unique on bookings) ────────────
  console.log('\n🔧  Ensuring indexes...');
  await db.collection('bookings').createIndex(
    { doctorId: 1, date: 1, time: 1 },
    { unique: true, background: true }
  );
  await db.collection('users').createIndex({ email: 1 }, { unique: true, background: true });
  await db.collection('whatsappsessions').createIndex({ phone: 1 }, { unique: true, background: true });
  await db.collection('whatsappsessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, background: true });
  console.log('   ✅  Indexes ready\n');

  // ── Summary ───────────────────────────────────────────────
  console.log('═'.repeat(48));
  console.log(`✅  Import complete — ${totalInserted} total records\n`);

  // Print counts per collection
  for (const { col } of COLLECTIONS) {
    const count = await db.collection(col).countDocuments();
    console.log(`   ${col.padEnd(16)} ${count} documents`);
  }

  console.log('\n🔑  Login Credentials:');
  console.log('   Super Admin:  admin@smartclinic.sa');
  console.log('   Admin:        sarah@smartclinic.sa');
  console.log('   Admin:        mohammed@smartclinic.sa');
  console.log('   Password:     Admin@SmartClinic2024');
  console.log('\n   ⚠️  Change passwords before going live!');
  console.log('═'.repeat(48) + '\n');

  await mongoose.disconnect();
}

// ── Extended JSON converter ────────────────────────────────
// Converts MongoDB Extended JSON format ($oid, $date) to real JS types
function convertExtJSON(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(convertExtJSON);

  // $oid → ObjectId
  if (obj.$oid !== undefined) {
    const { ObjectId } = require('mongoose').Types;
    return new ObjectId(obj.$oid);
  }

  // $date → Date
  if (obj.$date !== undefined) {
    return new Date(obj.$date);
  }

  // Recurse into all keys
  const out = {};
  for (const key of Object.keys(obj)) {
    out[key] = convertExtJSON(obj[key]);
  }
  return out;
}

run().catch(err => {
  console.error('\n❌  Import failed:', err.message);
  if (err.code === 'MODULE_NOT_FOUND') {
    console.error('\n   Run this first: npm install');
  }
  process.exit(1);
});
