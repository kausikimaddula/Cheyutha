const express = require('express');

const { donorAuth } = require('../../middleware/donorAuth');
const User = require('../../models/User');
const Donation = require('../../models/Donation');

const router = express.Router();

router.get('/', donorAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.donor.userId).select('name email createdAt');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt } });
  } catch (err) {
    return next(err);
  }
});

router.get('/donations', donorAuth, async (req, res, next) => {
  try {
    const donations = await Donation.find({ userId: req.donor.userId })
      .sort({ createdAt: -1 })
      .select('-__v');

    return res.json({ donations });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
