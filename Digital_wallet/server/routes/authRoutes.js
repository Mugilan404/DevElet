const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();
const SECRET = 'wallet_secret';

// 🔐 Register
router.post('/register', async (req, res) => {
  const { name, email, password, contact } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const hashedPwd = await bcrypt.hash(password, 10);

    db.run(
      `INSERT INTO users (name, email, password, contact, balance) VALUES (?, ?, ?, ?, 0.00)`,
      [name || '', email, hashedPwd, contact || ''],
      function (err) {
        if (err) {
          console.error('❌ Registration error:', err.message);
          return res.status(400).json({ error: 'Email already registered or invalid input.' });
        }
        return res.status(201).json({ message: 'Registration successful' });
      }
    );
  } catch (err) {
    console.error('❌ Server error during registration:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 🔓 Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
    if (err) {
      console.error('❌ DB error during login:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    try {
      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(401).json({ error: 'Invalid credentials' });

      const token = jwt.sign({ id: user.id, email: user.email }, SECRET);
      res.json({ token });
    } catch (err) {
      console.error('❌ Password check failed:', err.message);
      res.status(500).json({ error: 'Server error' });
    }
  });
});

// 👤 Get Profile
router.get('/profile', authenticateToken, (req, res) => {
  db.get(
    `SELECT name, email, contact, balance FROM users WHERE id = ?`,
    [req.user.id],
    (err, row) => {
      if (err || !row) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(row);
    }
  );
});

module.exports = router;
