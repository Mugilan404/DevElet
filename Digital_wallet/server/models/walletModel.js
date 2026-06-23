const db = require('../db');

const WalletModel = {
  // 💰 Get wallet balance
  getBalance: (userId, callback) => {
    db.get(`SELECT balance FROM users WHERE id = ?`, [userId], callback);
  },

  // ➕ Add funds to wallet
  addFunds: (userId, amount, callback) => {
    db.run(
      `UPDATE users SET balance = balance + ? WHERE id = ?`,
      [amount, userId],
      function (err) {
        if (err) return callback(err);
        WalletModel.logTransaction(userId, 'credit', amount, 'External', callback);
      }
    );
  },

  // 🔄 Transfer money between users
  transferFunds: (fromId, toUsername, amount, callback) => {
    db.get(`SELECT id FROM users WHERE username = ?`, [toUsername], (err, recipient) => {
      if (err || !recipient) return callback('Recipient not found');

      db.get(`SELECT balance FROM users WHERE id = ?`, [fromId], (err, sender) => {
        if (err || sender.balance < amount) return callback('Insufficient balance');

        db.run(`UPDATE users SET balance = balance - ? WHERE id = ?`, [amount, fromId]);
        db.run(`UPDATE users SET balance = balance + ? WHERE id = ?`, [amount, recipient.id]);

        // Log both transactions
        WalletModel.logTransaction(fromId, 'debit', amount, toUsername, () => {});
        WalletModel.logTransaction(recipient.id, 'credit', amount, 'From ' + fromId, () => {});
        callback(null, { message: 'Transfer successful' });
      });
    });
  },

  // 📜 Get user transactions
  getTransactions: (userId, callback) => {
    db.all(
      `SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC`,
      [userId],
      callback
    );
  },

  // 📝 Log a transaction
  logTransaction: (userId, type, amount, partner, callback) => {
    db.run(
      `INSERT INTO transactions (user_id, type, amount, partner) VALUES (?, ?, ?, ?)`,
      [userId, type, amount, partner],
      callback
    );
  }
};

module.exports = WalletModel;
