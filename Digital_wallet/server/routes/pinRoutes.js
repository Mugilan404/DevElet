const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db'); // SQLite connection
const authenticateToken = require('../middleware/authMiddleware');

// 👉 Set PIN
router.post('/set', authenticateToken, async (req, res) => {
  const { pin } = req.body;
  const userId = req.user.id;

  if (!pin || !/^\d{4}$/.test(pin)) {
    return res.status(400).json({ message: 'PIN must be exactly 4 digits' });
  }

  try {
    const hashedPin = await bcrypt.hash(pin, 10);
    db.run('UPDATE users SET pin = ? WHERE id = ?', [hashedPin, userId], (err) => {
      if (err) {
        console.error('Error setting PIN:', err);
        return res.status(500).json({ message: 'Server error while setting PIN' });
      }
      return res.status(200).json({ message: 'PIN set successfully' });
    });
  } catch (error) {
    console.error('Hashing error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// 👉 Verify PIN
router.post('/verify', authenticateToken, (req, res) => {
  const { pin } = req.body;
  const userId = req.user.id;

  if (!pin) return res.status(400).json({ message: 'PIN is required' });

  db.get('SELECT pin FROM users WHERE id = ?', [userId], async (err, row) => {
    if (err || !row || !row.pin) {
      return res.status(404).json({ message: 'No PIN set or user not found' });
    }

    try {
      const match = await bcrypt.compare(pin, row.pin);
      if (!match) return res.status(401).json({ message: 'Incorrect PIN' });

      return res.status(200).json({ message: 'PIN verified' });
    } catch (error) {
      console.error('Error verifying PIN:', error);
      return res.status(500).json({ message: 'Server error while verifying PIN' });
    }
  });
});

// 👉 Update PIN
router.put('/update', authenticateToken, (req, res) => {
  const { oldPin, newPin } = req.body;
  const userId = req.user.id;

  if (!oldPin || !newPin || !/^\d{4}$/.test(newPin)) {
    return res.status(400).json({ message: 'Both old and new 4-digit PINs are required' });
  }

  db.get('SELECT pin FROM users WHERE id = ?', [userId], async (err, row) => {
    if (err || !row || !row.pin) {
      return res.status(404).json({ message: 'User not found or PIN not set' });
    }

    try {
      const match = await bcrypt.compare(oldPin, row.pin);
      if (!match) return res.status(401).json({ message: 'Old PIN is incorrect' });

      const newHashedPin = await bcrypt.hash(newPin, 10);
      db.run('UPDATE users SET pin = ? WHERE id = ?', [newHashedPin, userId], (err) => {
        if (err) {
          console.error('Error updating PIN:', err);
          return res.status(500).json({ message: 'Server error while updating PIN' });
        }
        return res.status(200).json({ message: 'PIN updated successfully' });
      });
    } catch (error) {
      console.error('Update error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });
});

module.exports = router;
