const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const { validateUsername, validatePassword } = require('../utils/validator');

const SECRET = 'wallet_secret'; // Store securely in .env

const AuthController = {
  // 📝 Register a new user
  register: async (req, res) => {
    const { username, password } = req.body;

    if (!validateUsername(username) || !validatePassword(password)) {
      return res.status(400).json({ error: 'Invalid username or password format' });
    }

    UserModel.getUserByUsername(username, async (err, user) => {
      if (user) return res.status(400).json({ error: 'Username already taken' });

      UserModel.register(username, password, (err, userId) => {
        if (err) return res.status(500).json({ error: 'Registration failed' });
        res.json({ message: 'User registered successfully', userId });
      });
    });
  },

  // 🔐 Login and return JWT token
  login: (req, res) => {
    const { username, password } = req.body;

    UserModel.getUserByUsername(username, async (err, user) => {
      if (err || !user) return res.status(400).json({ error: 'Invalid credentials' });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

      const token = jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: '2h' });
      res.json({ message: 'Login successful', token });
    });
  }
};

module.exports = AuthController;
