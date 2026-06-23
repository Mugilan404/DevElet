const { getDB } = require('../models/db');

// 🔍 Find user by email
async function findByEmail(email) {
  const db = await getDB();
  return db.get('SELECT * FROM users WHERE email = ?', [email]);
}

// 🔍 Find user by ID
async function findById(id) {
  const db = await getDB();
  return db.get('SELECT * FROM users WHERE id = ?', [id]);
}

// ➕ Create new user
async function createUser(name, email, hashedPassword) {
  const db = await getDB();
  const result = await db.run(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [name, email, hashedPassword]
  );
  return result.lastID;
}

module.exports = {
  findByEmail,
  findById,
  createUser
};
