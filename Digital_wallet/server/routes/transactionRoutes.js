const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

// 📜 Get All Transactions for Logged-in User
router.get('/', authenticateToken, (req, res) => {
  db.all(
    `SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch transactions' });
      res.json({ transactions: rows });
    }
  );
});

// 🔍 Filter Transactions by Type (credit/debit)
router.get('/type/:type', authenticateToken, (req, res) => {
  const { type } = req.params;

  if (!['credit', 'debit'].includes(type))
    return res.status(400).json({ error: 'Invalid transaction type' });

  db.all(
    `SELECT * FROM transactions WHERE user_id = ? AND type = ? ORDER BY date DESC`,
    [req.user.id, type],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch transactions' });
      res.json({ transactions: rows });
    }
  );
});

// 📆 Get Latest N Transactions (e.g., for dashboard widgets)
router.get('/recent/:limit', authenticateToken, (req, res) => {
  const limit = parseInt(req.params.limit) || 5;

  db.all(
    `SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC LIMIT ?`,
    [req.user.id, limit],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch recent transactions' });
      res.json({ transactions: rows });
    }
  );
});

module.exports = router;
