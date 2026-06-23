const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

// 💰 Get Wallet Balance
router.get('/balance', authenticateToken, (req, res) => {
  db.get(`SELECT balance FROM users WHERE id = ?`, [req.user.id], (err, row) => {
    if (err || !row) return res.status(400).json({ error: 'User not found' });
    res.json({ balance: row.balance });
  });
});

// ➕ Add Money to Wallet
router.post('/add-funds', authenticateToken, (req, res) => {
  const amount = parseFloat(req.body.amount);
  if (amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

  db.run(`UPDATE users SET balance = balance + ? WHERE id = ?`, [amount, req.user.id], (err) => {
    if (err) return res.status(500).json({ error: 'Failed to add funds' });

    db.run(`INSERT INTO transactions (user_id, type, amount, partner) VALUES (?, ?, ?, ?)`,
      [req.user.id, 'credit', amount, 'External'], (err) => {
        if (err) return res.status(500).json({ error: 'Transaction log failed' });
        res.json({ message: 'Funds added successfully' });
      });
  });
});

// 🔄 Transfer Money to Another User
router.post('/transfer', authenticateToken, (req, res) => {
  const { toUsername, amount } = req.body;
  const amt = parseFloat(amount);

  if (amt <= 0) return res.status(400).json({ error: 'Invalid amount' });

  db.get(`SELECT id FROM users WHERE username = ?`, [toUsername], (err, recipient) => {
    if (!recipient) return res.status(400).json({ error: 'Recipient not found' });

    db.get(`SELECT balance FROM users WHERE id = ?`, [req.user.id], (err, sender) => {
      if (!sender || sender.balance < amt)
        return res.status(400).json({ error: 'Insufficient funds' });

      db.run(`UPDATE users SET balance = balance - ? WHERE id = ?`, [amt, req.user.id]);
      db.run(`UPDATE users SET balance = balance + ? WHERE id = ?`, [amt, recipient.id]);

      // Log both transactions
      db.run(`INSERT INTO transactions (user_id, type, amount, partner) VALUES (?, ?, ?, ?)`,
        [req.user.id, 'debit', amt, toUsername]);
      db.run(`INSERT INTO transactions (user_id, type, amount, partner) VALUES (?, ?, ?, ?)`,
        [recipient.id, 'credit', amt, req.user.username]);

      res.json({ message: 'Transfer successful' });
    });
  });
});

// 📜 View Transactions
router.get('/transactions', authenticateToken, (req, res) => {
  db.all(`SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC`,
    [req.user.id], (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch transactions' });
      res.json({ transactions: rows });
    });
});

// 👤 Get User Profile Info (name, email, contact, balance)
router.get('/profile', authenticateToken, (req, res) => {
  db.get(
    `SELECT name, email, contact, balance FROM users WHERE id = ?`,
    [req.user.id],
    (err, row) => {
      if (err || !row) return res.status(400).json({ error: 'User not found' });

      res.json({
        name: row.name,
        email: row.email,
        contact: row.contact || 'Not Provided',
        balance: row.balance || 0,
      });
    }
  );
});

module.exports = router;
