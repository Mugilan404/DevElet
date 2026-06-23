const db = require('../db');
const bcrypt = require('bcrypt');

const UserModel = {
  // 🔐 Register a new user
  register: async (username, password, callback) => {
    const hashedPwd = await bcrypt.hash(password, 10);
    db.run(
      `INSERT INTO users (username, password, balance) VALUES (?, ?, 0)`,
      [username, hashedPwd],
      function (err) {
        callback(err, this?.lastID);
      }
    );
  },

  // 🔓 Get user by username
  getUserByUsername: (username, callback) => {
    db.get(`SELECT * FROM users WHERE username = ?`, [username], callback);
  },

  // 🔐 Set or update PIN
  setPin: async (userId, pin, callback) => {
    const hashedPin = await bcrypt.hash(pin, 10);
    db.run(`UPDATE users SET pin = ? WHERE id = ?`, [hashedPin, userId], callback);
  },

  // 🔍 Verify PIN
  verifyPin: (userId, inputPin, callback) => {
    db.get(`SELECT pin FROM users WHERE id = ?`, [userId], async (err, row) => {
      if (err || !row) return callback(false);
      const isMatch = await bcrypt.compare(inputPin, row.pin);
      callback(isMatch);
    });
  },

  // 💰 Get balance
  getBalance: (userId, callback) => {
    db.get(`SELECT balance FROM users WHERE id = ?`, [userId], callback);
  },

  // 💳 Update balance
  updateBalance: (userId, amount, isCredit, callback) => {
    const query = `UPDATE users SET balance = balance ${isCredit ? '+' : '-'} ? WHERE id = ?`;
    db.run(query, [amount, userId], callback);
  }
};

module.exports = UserModel;
