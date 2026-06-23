const TransactionModel = require('../models/transactionModel');

const TransactionController = {
  // 📜 Get all transactions
  getAllTransactions: (req, res) => {
    const userId = req.user.id;

    TransactionModel.getAll(userId, (err, transactions) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch transactions' });
      res.json({ transactions });
    });
  },

  // 🔍 Get transactions by type: credit/debit
  getByType: (req, res) => {
    const userId = req.user.id;
    const type = req.params.type; // credit or debit

    TransactionModel.getByType(userId, type, (err, transactions) => {
      if (err) return res.status(400).json({ error: err });
      res.json({ transactions });
    });
  },

  // 📆 Get recent N transactions
  getRecent: (req, res) => {
    const userId = req.user.id;
    const limit = parseInt(req.params.limit) || 5;

    TransactionModel.getRecent(userId, limit, (err, transactions) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch recent transactions' });
      res.json({ transactions });
    });
  }
};

module.exports = TransactionController;
