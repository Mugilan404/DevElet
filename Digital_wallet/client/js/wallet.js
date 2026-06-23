const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Get wallet balance
router.get('/balance', auth, async (req, res) => {
  const userId = req.user.userId;

  try {
    const [rows] = await db.query('SELECT balance FROM users WHERE id = ?', [userId]);
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });

    res.json({ balance: rows[0].balance });
  } catch (err) {
    console.error('Balance error:', err);
    res.status(500).json({ message: 'Failed to retrieve balance' });
  }
});

// Add funds to wallet
router.post('/add-funds', auth, async (req, res) => {
  const { amount } = req.body;
  const userId = req.user.userId;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: 'Enter a valid amount' });
  }

  try {
    await db.query('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, userId]);
    await db.query(
      'INSERT INTO transactions (user_id, type, amount, partner, date) VALUES (?, ?, ?, ?, NOW())',
      [userId, 'credit', amount, 'External Source']
    );

    res.json({ message: 'Funds added successfully' });
  } catch (err) {
    console.error('Add funds error:', err);
    res.status(500).json({ message: 'Error adding funds' });
  }
});

// Transfer funds to another user
router.post('/transfer', auth, async (req, res) => {
  const { recipientUsername, amount } = req.body;
  const senderId = req.user.userId;

  if (!recipientUsername || !amount || amount <= 0) {
    return res.status(400).json({ message: 'Invalid transfer request' });
  }

  try {
    // Get sender balance
    const [senderRows] = await db.query('SELECT balance, username FROM users WHERE id = ?', [senderId]);
    if (senderRows[0].balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Get recipient ID
    const [recipientRows] = await db.query('SELECT id FROM users WHERE username = ?', [recipientUsername]);
    if (recipientRows.length === 0) {
      return res.status(404).json({ message: 'Recipient not found' });
    }
    const recipientId = recipientRows[0].id;

    // Begin transaction
    await db.beginTransaction();

    // Deduct from sender
    await db.query('UPDATE users SET balance = balance - ? WHERE id = ?', [amount, senderId]);

    // Add to recipient
    await db.query('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, recipientId]);

    // Log both transactions
    await db.query(
      'INSERT INTO transactions (user_id, type, amount, partner, date) VALUES (?, ?, ?, ?, NOW())',
      [senderId, 'debit', amount, recipientUsername]
    );
    await db.query(
      'INSERT INTO transactions (user_id, type, amount, partner, date) VALUES (?, ?, ?, ?, NOW())',
      [recipientId, 'credit', amount, senderRows[0].username]
    );

    await db.commit();
    res.json({ message: 'Transfer successful' });
  } catch (err) {
    await db.rollback();
    console.error('Transfer error:', err);
    res.status(500).json({ message: 'Transfer failed' });
  }
});

// Get transaction history
router.get('/transactions', auth, async (req, res) => {
  const userId = req.user.userId;

  try {
    const [rows] = await db.query(
      'SELECT type, amount, partner, date FROM transactions WHERE user_id = ? ORDER BY date DESC',
      [userId]
    );
    res.json({ transactions: rows });
  } catch (err) {
    console.error('Transaction fetch error:', err);
    res.status(500).json({ message: 'Could not retrieve transactions' });
  }
});

module.exports = router;
