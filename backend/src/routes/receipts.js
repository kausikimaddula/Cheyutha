const express = require('express');

const Donation = require('../models/Donation');
const { buildReceiptPdf } = require('../utils/receiptPdf');

const router = express.Router();

router.get('/:transactionId', async (req, res, next) => {
  try {
    const { transactionId } = req.params;
    const donorId = String(req.query.donorId || '').trim();

    if (!donorId) {
      return res.status(400).json({ error: 'donorId is required' });
    }

    const donation = await Donation.findOne({ donorId, 'receipt.transactionId': transactionId }).select('-__v');
    if (!donation) {
      return res.status(404).json({ error: 'Receipt not found' });
    }

    return res.json({
      receipt: {
        donorName: donation.donorName,
        donorEmail: donation.donorEmail,
        cause: donation.cause,
        amount: donation.amount,
        currency: donation.currency,
        date: donation.receipt.issuedAt,
        transactionId: donation.receipt.transactionId,
      },
      photos: donation.photos,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:transactionId/pdf', async (req, res, next) => {
  try {
    const { transactionId } = req.params;
    const donorId = String(req.query.donorId || '').trim();

    if (!donorId) {
      return res.status(400).json({ error: 'donorId is required' });
    }

    const donation = await Donation.findOne({ donorId, 'receipt.transactionId': transactionId });
    if (!donation) {
      return res.status(404).json({ error: 'Receipt not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="receipt-${donation.receipt.transactionId}.pdf"`
    );

    const pdfDoc = buildReceiptPdf(donation);
    pdfDoc.pipe(res);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
