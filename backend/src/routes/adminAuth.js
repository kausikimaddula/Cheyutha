const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const Admin = require('../models/Admin');

const router = express.Router();

router.post(
  '/login',
  [body('username').isString().trim().isLength({ min: 2, max: 50 }), body('password').isString().isLength({ min: 6, max: 200 })],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Invalid input', details: errors.array() });
      }

      const username = String(req.body.username).trim().toLowerCase();
      const admin = await Admin.findOne({ username });
      if (!admin) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const ok = await bcrypt.compare(req.body.password, admin.passwordHash);
      if (!ok) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { type: 'admin', adminId: admin._id.toString(), username: admin.username },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
      );

      return res.json({ token });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/forgot-password',
  [body('username').isString().trim().isLength({ min: 2, max: 50 })],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Invalid input', details: errors.array() });
      }

      const username = String(req.body.username).trim().toLowerCase();
      const admin = await Admin.findOne({ username });

      // Always return a generic response to avoid enumeration.
      if (!admin) {
        return res.json({ ok: true, message: 'If an account exists, you will receive reset instructions.' });
      }

      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetHash = crypto.createHash('sha256').update(resetToken).digest('hex');

      admin.resetPasswordTokenHash = resetHash;
      admin.resetPasswordExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await admin.save();

      const payload = { ok: true, message: 'If an account exists, you will receive reset instructions.' };
      if (process.env.NODE_ENV !== 'production') {
        payload.resetToken = resetToken;
      }

      return res.json(payload);
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/reset-password',
  [body('token').isString().isLength({ min: 10, max: 2000 }), body('password').isString().isLength({ min: 6, max: 200 })],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Invalid input', details: errors.array() });
      }

      const token = String(req.body.token);
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

      const admin = await Admin.findOne({
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: { $gt: new Date() },
      });

      if (!admin) {
        return res.status(400).json({ error: 'Invalid or expired reset token' });
      }

      admin.passwordHash = await bcrypt.hash(req.body.password, 12);
      admin.resetPasswordTokenHash = undefined;
      admin.resetPasswordExpiresAt = undefined;
      await admin.save();

      return res.json({ ok: true, message: 'Password updated successfully.' });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
