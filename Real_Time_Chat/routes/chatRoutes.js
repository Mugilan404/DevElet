const express = require('express');
const path = require('path');
const router = express.Router();
const db = require('../models/db');
const { isAuthenticated } = require('../middleware/auth');

// ✅ Serve the chat page (protected)
router.get('/chat', isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/chat.html'));
});

// ✅ Serve the profile page (protected)
router.get('/profile', isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/profile.html'));
});

// ✅ Get user profile data
router.get('/api/profile', (req, res) => {
  if (!req.session.user) {
    console.warn('⚠️ Profile access attempt without session.');
    return res.status(401).json({ message: 'Not logged in' });
  }
  res.json(req.session.user);
});

// ✅ Get list of chat groups (protected)
const { getDB } = require('../models/db'); // ✅ correct import

router.get('/api/groups', isAuthenticated, async (req, res) => {
  try {
    const db = await getDB(); // ✅ resolve the DB promise
    const rows = await db.all('SELECT * FROM groups'); // ✅ use async db.all
    res.json(rows);
  } catch (err) {
    console.error('❌ Failed to fetch groups:', err.message);
    res.status(500).json({ message: 'Server error while fetching groups.' });
  }
});


module.exports = router;
