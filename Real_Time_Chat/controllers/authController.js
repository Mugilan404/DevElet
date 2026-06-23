const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');

// 📥 Register User
exports.registerUser = async (req, res) => {
  const { name, email, password, confirm } = req.body;

  if (!name || !email || !password || !confirm) {
    return res.status(400).send('All fields are required.');
  }

  if (password !== confirm) {
    return res.status(400).send('Passwords do not match.');
  }

  try {
    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
      return res.status(400).send('Email is already registered.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await userModel.createUser(name, email, hashedPassword);

    res.redirect('/login.html');
  } catch (err) {
    console.error('❌ Registration Error:', err.message);
    res.status(500).send('Server error during registration.');
  }
};

// 🔑 Login User
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send('Please enter both email and password.');
  }

  try {
    const user = await userModel.findByEmail(email);
    if (!user) {
      return res.status(401).send('Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).send('Invalid email or password.');
    }

    // Store in session
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email
    };

    res.redirect('/chat.html');
  } catch (err) {
    console.error('❌ Login Error:', err.message);
    res.status(500).send('Server error during login.');
  }
};

// 🚪 Logout User
// === Logout User ===
exports.logoutUser = (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('❌ Logout error:', err);
      return res.status(500).send('Error logging out.');
    }
    // Redirect after logout
    res.redirect('/login.html'); // or '/index.html' if preferred
  });
};

// 🧠 Get User Profile
exports.getUserProfile = (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ message: 'Not logged in' });
  }

  res.json({
    id: req.session.user.id,
    name: req.session.user.name,
    email: req.session.user.email
  });
};