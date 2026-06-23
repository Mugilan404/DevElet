const UserModel = require('../models/userModel');
const { validatePIN } = require('../utils/validator');

const UserController = {
  // 🔐 Set or Update PIN
  setPin: async (req, res) => {
    const { pin } = req.body;
    const userId = req.user.id;

    if (!validatePIN(pin)) {
      return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
    }

    try {
      await UserModel.setPin(userId, pin, (err) => {
        if (err) return res.status(500).json({ error: 'Failed to set PIN' });
        res.json({ message: 'PIN set successfully' });
      });
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  },

  // 🔍 Verify PIN (before showing sensitive info)
  verifyPin: (req, res) => {
    const { pin } = req.body;
    const userId = req.user.id;

    UserModel.verifyPin(userId, pin, (isMatch) => {
      if (!isMatch) return res.status(401).json({ error: 'Invalid PIN' });
      res.json({ message: 'PIN verified' });
    });
  },

  // 💰 View Wallet Balance
  getBalance: (req, res) => {
    const userId = req.user.id;

    UserModel.getBalance(userId, (err, row) => {
      if (err) return res.status(500).json({ error: 'Failed to retrieve balance' });
      res.json({ balance: row.balance });
    });
  }
};

module.exports = UserController;
