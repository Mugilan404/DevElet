const express = require('express');
const router = express.Router();
const userModel = require('../models/userModel');
const roomModel = require('../models/roomModel');

// 👤 Get profile of currently logged-in user
router.get('/profile', async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const user = await userModel.findById(req.session.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email
    });
  } catch (err) {
    console.error('❌ Profile fetch error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// 📦 Get list of all chat groups (rooms)
router.get('/rooms', async (req, res) => {
  try {
    const rooms = await roomModel.getAllRooms();
    res.json(rooms);
  } catch (err) {
    console.error('❌ Room fetch error:', err.message);
    res.status(500).json({ message: 'Failed to load rooms' });
  }
});

module.exports = router;
