const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db'); // SQLite connection
const authenticateToken = require('../middleware/authMiddleware');

// 👉 Set PIN
document.getElementById('setPinForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const pin = document.getElementById('pin').value.trim();
  const confirmPin = document.getElementById('confirmPin').value.trim();
  const setPinMessage = document.getElementById('setPinMessage');

  if (pin !== confirmPin) {
    setPinMessage.textContent = 'PINs do not match.';
    return;
  }

  if (!/^\d{4}$/.test(pin)) {
    setPinMessage.textContent = 'PIN must be exactly 4 digits.';
    return;
  }

  try {
    const token = localStorage.getItem('token');

    const response = await fetch('http://localhost:3000/api/pin/set', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ pin })
    });

    const data = await response.json();

    if (response.ok) {
      alert('PIN set successfully! Redirecting to login...');
      localStorage.removeItem('token'); // clear temp auth
      window.location.href = 'login.html';
    } else {
      setPinMessage.textContent = data.message || 'Failed to set PIN.';
    }
  } catch (error) {
    console.error('Error setting PIN:', error);
    setPinMessage.textContent = 'Server error. Try again.';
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
    } catch (err) {
      console.error('❌ Error verifying PIN:', err);
      res.status(500).json({ message: 'Server error while verifying PIN' });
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
    if (err || !row) return res.status(404).json({ message: 'User not found' });

    try {
      const match = await bcrypt.compare(oldPin, row.pin);
      if (!match) return res.status(401).json({ message: 'Old PIN is incorrect' });

      const hashedNewPin = await bcrypt.hash(newPin, 10);
      db.run('UPDATE users SET pin = ? WHERE id = ?', [hashedNewPin, userId], function (err) {
        if (err) {
          console.error('❌ Error updating PIN:', err);
          return res.status(500).json({ message: 'Server error while updating PIN' });
        }
        return res.status(200).json({ message: 'PIN updated successfully' });
      });
    } catch (err) {
      console.error('❌ Server error (update PIN):', err);
      res.status(500).json({ message: 'Server error' });
    }
  });
});

module.exports = router;
