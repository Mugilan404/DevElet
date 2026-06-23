const db = require('../db');

const TransactionModel = {
  // 📜 Get all transactions for a user
  getAll: (userId, callback) => {
    db.all(
      `SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC`,
      [userId],
      callback
    );
  },

  // 🔍 Filter by transaction type: 'credit' or 'debit'
  getByType: (userId, type, callback) => {
    if (!['credit', 'debit'].includes(type)) {
      return callback('Invalid transaction type');
    }

    db.all(
      `SELECT * FROM transactions WHERE user_id = ? AND type = ? ORDER BY date DESC`,
      [userId, type],
      callback
    );
  },

  // 📆 Get recent N transactions
  getRecent: (userId, limit, callback) => {
    db.all(
      `SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC LIMIT ?`,
      [userId, limit],
      callback
    );
  },

  // 📝 Log a new transaction
  create: (userId, type, amount, partner, callback) => {
    db.run(
      `INSERT INTO transactions (user_id, type, amount, partner) VALUES (?, ?, ?, ?)`,
      [userId, type, amount, partner],
      callback
    );
  }
};

module.exports = TransactionModel;
