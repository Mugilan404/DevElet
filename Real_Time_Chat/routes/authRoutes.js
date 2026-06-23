const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');

// 🔐 Register new user
router.post('/register', async (req, res) => {
  const { name, email, password, confirm } = req.body;

  if (!name || !email || !password || !confirm) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  if (password !== confirm) {
    return res.status(400).json({ message: 'Passwords do not match.' });
  }

  try {
    const existing = await userModel.findByEmail(email);
    if (existing) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const userId = await userModel.createUser(name, email, hashed);

    req.session.user = { id: userId, name, email };
    res.status(201).json({ message: 'Registered successfully', id: userId });
  } catch (err) {
    console.error('❌ Registration error:', err.message);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

// 🔐 Login existing user
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await userModel.findByEmail(email);

  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

  // Save session
  req.session.user = { id: user.id, name: user.name, email: user.email };

  res.status(200).json({ message: 'Login successful', user: req.session.user });
});


// 🔓 Logout user
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
});

module.exports = router;
