const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const User = require('../models/User');

const router = express.Router();

router.post(
  '/signup',
  [
    body('name').isString().trim().isLength({ min: 2, max: 80 }),
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 6, max: 200 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Invalid input', details: errors.array() });
      }

      const email = String(req.body.email).trim().toLowerCase();
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ error: 'Email already registered' });
      }

      const passwordHash = await bcrypt.hash(req.body.password, 12);
      const user = await User.create({
        name: req.body.name,
        email,
        passwordHash,
      });

      const token = jwt.sign(
        { type: 'donor', userId: user._id.toString(), email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      return res.status(201).json({
        token,
        user: { id: user._id, name: user.name, email: user.email },
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/login',
  [body('email').isEmail().normalizeEmail(), body('password').isString().isLength({ min: 6, max: 200 })],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Invalid input', details: errors.array() });
      }

      const email = String(req.body.email).trim().toLowerCase();
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const ok = await bcrypt.compare(req.body.password, user.passwordHash);
      if (!ok) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { type: 'donor', userId: user._id.toString(), email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      return res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/forgot-password',
  [body('email').isEmail().normalizeEmail()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Invalid input', details: errors.array() });
      }

      const email = String(req.body.email).trim().toLowerCase();
      const user = await User.findOne({ email });

      // Always return a generic response to avoid account enumeration.
      if (!user) {
        return res.json({ ok: true, message: 'If an account exists, you will receive reset instructions.' });
      }

      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetHash = crypto.createHash('sha256').update(resetToken).digest('hex');

      user.resetPasswordTokenHash = resetHash;
      user.resetPasswordExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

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

      const user = await User.findOne({
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: { $gt: new Date() },
      });

      if (!user) {
        return res.status(400).json({ error: 'Invalid or expired reset token' });
      }

      user.passwordHash = await bcrypt.hash(req.body.password, 12);
      user.resetPasswordTokenHash = undefined;
      user.resetPasswordExpiresAt = undefined;
      await user.save();

      return res.json({ ok: true, message: 'Password updated successfully.' });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
