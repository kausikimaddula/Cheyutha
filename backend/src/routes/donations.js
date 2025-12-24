const express = require('express');
const { body, validationResult } = require('express-validator');

const Donation = require('../models/Donation');
const { normalizeCause } = require('../utils/cause');
const { donorId: makeDonorId, transactionId: makeTransactionId } = require('../utils/ids');
const jwt = require('jsonwebtoken');

const router = express.Router();

router.post(
  '/',
  [
    body('donorName').isString().trim().isLength({ min: 2, max: 80 }),
    body('donorEmail').isEmail().normalizeEmail(),
    body('cause').custom((value) => {
      const cause = normalizeCause(value);
      if (!cause) throw new Error('Invalid cause');
      return true;
    }),
    body('amount').isFloat({ gt: 0 }).toFloat(),
    body('payment').isObject(),
    body('payment.method').isString().isIn(['SIMULATED']),
    body('payment.confirmed').custom((value) => {
      if (value === true || value === 'true') return true;
      throw new Error('Payment not confirmed');
    }),
    body('donorId').optional().isString().isLength({ min: 8, max: 80 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Invalid input', details: errors.array() });
      }

      // Optional: link donation to logged-in donor
      let userId = null;
      const auth = req.headers.authorization || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
      if (token) {
        try {
          const payload = jwt.verify(token, process.env.JWT_SECRET);
          if (payload?.type === 'donor' && payload.userId) {
            userId = payload.userId;
          }
        } catch {
          // ignore invalid donor token for donation creation
        }
      }

      const donorId = req.body.donorId || (userId ? `user_${userId}` : makeDonorId());
      const cause = normalizeCause(req.body.cause);

      const transactionId = makeTransactionId();
      const issuedAt = new Date();

      const donation = await Donation.create({
        userId,
        donorId,
        donorName: req.body.donorName,
        donorEmail: req.body.donorEmail,
        cause,
        amount: req.body.amount,
        currency: 'INR',
        status: 'PAID',
        receipt: { transactionId, issuedAt },
        photos: [],
      });

      return res.status(201).json({
        donationId: donation._id,
        donorId,
        receipt: {
          donorName: donation.donorName,
          cause: donation.cause,
          amount: donation.amount,
          currency: donation.currency,
          date: donation.receipt.issuedAt,
          transactionId: donation.receipt.transactionId,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/', async (req, res, next) => {
  try {
    const donorId = String(req.query.donorId || '').trim();
    if (!donorId) {
      return res.status(400).json({ error: 'donorId is required' });
    }

    const donations = await Donation.find({ donorId })
      .sort({ createdAt: -1 })
      .select('-__v');

    return res.json({ donations });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
