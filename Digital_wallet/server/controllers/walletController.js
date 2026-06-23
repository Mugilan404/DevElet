const WalletModel = require('../models/walletModel');
const UserModel = require('../models/userModel');
const { validateAmount, validateTransferInput } = require('../utils/validator');

const WalletController = {
  // ➕ Add funds from external source
  addFunds: (req, res) => {
    const userId = req.user.id;
    const { amount } = req.body;

    if (!validateAmount(amount)) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    WalletModel.addFunds(userId, parseFloat(amount), (err) => {
      if (err) return res.status(500).json({ error: 'Failed to add funds' });
      res.json({ message: 'Funds added successfully' });
    });
  },

  // 🔁 Transfer funds to another user
  transfer: (req, res) => {
    const fromId = req.user.id;
    const { toUsername, amount } = req.body;

    if (!validateTransferInput({ toUsername, amount })) {
      return res.status(400).json({ error: 'Invalid transfer input' });
    }

    WalletModel.transferFunds(fromId, toUsername, parseFloat(amount), (err, result) => {
      if (err) return res.status(400).json({ error: err });
      res.json({ message: result.message });
    });
  },

  // 📜 Get all transaction history
  getTransactions: (req, res) => {
    const userId = req.user.id;

    WalletModel.getTransactions(userId, (err, transactions) => {
      if (err) return res.status(500).json({ error: 'Failed to load transactions' });
      res.json({ transactions });
    });
  }
};

module.exports = WalletController;
