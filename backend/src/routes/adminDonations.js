const path = require('path');
const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');

const Donation = require('../models/Donation');
const { adminAuth } = require('../middleware/adminAuth');
const { buildReceiptPdf } = require('../utils/receiptPdf');
const { configureCloudinary, isCloudinaryEnabled, uploadImageBuffer } = require('../utils/cloudinary');

const router = express.Router();

configureCloudinary();

const localDiskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const safe = String(file.originalname || 'photo').replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}_${safe}`);
  },
});

const upload = multer({
  storage: isCloudinaryEnabled() ? multer.memoryStorage() : localDiskStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.get('/', adminAuth, async (req, res, next) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 }).limit(200).select('-__v');
    return res.json({ donations });
  } catch (err) {
    return next(err);
  }
});

router.get('/:donationId/receipt', adminAuth, async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.donationId).select('-__v');
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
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

router.get('/:donationId/receipt/pdf', adminAuth, async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.donationId);
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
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

router.post(
  '/:donationId/photos',
  adminAuth,
  upload.array('photos', 5),
  [body('caption').optional().isString().trim().isLength({ max: 200 })],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Invalid input', details: errors.array() });
      }

      const donation = await Donation.findById(req.params.donationId);
      if (!donation) {
        return res.status(404).json({ error: 'Donation not found' });
      }

      // Enforce proof upload within 24 hours of donation
      const now = Date.now();
      const donationTime = new Date(donation.createdAt).getTime();
      const within24h = now - donationTime <= 24 * 60 * 60 * 1000;
      if (!within24h) {
        return res.status(400).json({ error: 'Proof photos must be uploaded within 24 hours of donation' });
      }

      const caption = req.body.caption || '';
      const files = Array.isArray(req.files) ? req.files : [];

      let newPhotos = [];

      if (isCloudinaryEnabled()) {
        const uploads = await Promise.all(
          files.map(async (f) => {
            const uploaded = await uploadImageBuffer({ buffer: f.buffer, folder: 'cheyutha/proof-photos' });
            return {
              url: uploaded.url,
              cloudinaryPublicId: uploaded.publicId,
              uploadedAt: new Date(),
              caption,
            };
          })
        );
        newPhotos = uploads;
      } else {
        newPhotos = files.map((f) => ({
          url: `/uploads/${f.filename}`,
          cloudinaryPublicId: '',
          uploadedAt: new Date(),
          caption,
        }));
      }

      donation.photos.push(...newPhotos);
      await donation.save();

      return res.json({ photos: donation.photos });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
