const express = require('express');
const User    = require('../models/User');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// GET /api/users — list all freelancers (public)
router.get('/', async (req, res) => {
  try {
    const { skills, minRate, maxRate } = req.query;
    const filter = { role: 'freelancer', isActive: true };
    if (skills) filter.skills = { $in: skills.split(',') };
    if (minRate || maxRate) {
      filter.hourlyRate = {};
      if (minRate) filter.hourlyRate.$gte = Number(minRate);
      if (maxRate) filter.hourlyRate.$lte = Number(maxRate);
    }
    const users = await User.find(filter).select('-__v');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/:id — get one user profile (public)
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/users/:id — update own profile (protected)
router.patch('/:id', protect, async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id)
      return res.status(403).json({ error: 'You can only edit your own profile' });

    // Never allow role or password change via this route
    const { password, role, ...updates } = req.body;

    const updated = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select('-__v');

    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
