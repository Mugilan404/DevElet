// models/User.js
const db = require('../db');
const bcrypt = require('bcrypt');

const User = {
  // Register new user
  register: async (name, email, password, role, callback) => {
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const sql = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
      db.query(sql, [name, email, hashedPassword, role], callback);
    } catch (error) {
      callback(error, null);
    }
  },

  // Find user by email
  findByEmail: (email, callback) => {
    const sql = 'SELECT * FROM users WHERE email = ?';
    db.query(sql, [email], callback);
  },

  // Find user by ID
  findById: (id, callback) => {
    const sql = 'SELECT * FROM users WHERE id = ?';
    db.query(sql, [id], callback);
  },

  // Get all users (optional admin route)
  getAllUsers: (callback) => {
    const sql = 'SELECT id, name, email, role, created_at FROM users';
    db.query(sql, callback);
  }
};

module.exports = User;
