require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
const path    = require('path');
const connectDB = require('./config/db');
const { attachLogger } = require('./middleware/audit');

const app = express();
connectDB();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '20mb' })); // allow base64 images
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(morgan('dev'));
app.use(attachLogger);

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',         require('./routes/authRoutes'));
app.use('/api/doctors',      require('./routes/doctorRoutes'));
app.use('/api/bookings',     require('./routes/bookingRoutes'));
app.use('/api/whatsapp',     require('./routes/whatsappRoutes'));
app.use('/api/google',       require('./routes/googleRoutes'));
app.use('/api/dashboard',    require('./routes/dashboardRoutes'));
app.use('/api/audit-logs',   require('./routes/auditRoutes'));
app.use('/api/blocked-slots',require('./routes/blockedSlotRoutes'));
app.use('/api/offers',       require('./routes/offerRoutes'));
app.use('/api/holidays',     require('./routes/holidayRoutes'));

app.get('/api/health', (_, res) => res.json({ status: 'ok' }));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ message: err.message }); });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ SmartClinic API on port ${PORT}`));
