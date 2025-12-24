const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { connectDb } = require('./utils/db');
const { notFoundHandler, errorHandler } = require('./middleware/errors');

const healthRoutes = require('./routes/health');
const donationRoutes = require('./routes/donations');
const receiptRoutes = require('./routes/receipts');
const donorAuthRoutes = require('./routes/auth');
const meRoutes = require('./routes/me');
const adminAuthRoutes = require('./routes/adminAuth');
const adminDonationRoutes = require('./routes/adminDonations');
const { startListening } = require('./utils/listen');

const app = express();

app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/health', healthRoutes);
app.use('/api/auth', donorAuthRoutes);
app.use('/api/me', meRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/receipts', receiptRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/donations', adminDonationRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const port = process.env.PORT || 5000;

connectDb()
  .then(() => {
    startListening(app, { preferredPort: port });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', err);
    process.exit(1);
  });
