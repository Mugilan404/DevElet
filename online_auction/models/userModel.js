// models/userModel.js
const db = require("../db/db");

// ✅ Create a new user
exports.createUser = async (username, email, hashedPassword) => {
  const [result] = await db.query(
    "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
    [username, email, hashedPassword]
  );
  return result;
};


// ✅ Find user by email
exports.findByEmail = async (email) => {
  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0];
};

// ✅ Find user by username
exports.findByUsername = async (username) => {
  const [rows] = await db.query("SELECT * FROM users WHERE username = ?", [username]);
  return rows[0];
};

// ✅ Get all users (for admin view)
exports.getAllUsers = async () => {
  const [rows] = await db.query("SELECT id, name, email, username, is_admin FROM users");
  return rows;
};
