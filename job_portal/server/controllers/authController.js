const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db'); // should return a connection via mysql2/promise

const SECRET = process.env.JWT_SECRET || 'jobquest_secret_key';

// === Register ===
exports.register = async (req, res) => {
  const { name, email, role , password } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).send("All fields are required.");
  }

  try {
    const connection = await db();

    const [existing] = await connection.query(
      "SELECT * FROM users WHERE name = ? OR email = ?",
      [name, email]
    );

    if (existing.length > 0) {
      return res.status(409).send("Username or Email already exists.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await connection.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role]
    );

    res.redirect("/login.html");
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).send("Server error");
  }
};


// === Login ===
exports.login = async (req, res) => {
  const { email, password } = req.body;

 res.redirect("../dashboard.html");
};

// === Get Profile (Protected) ===
exports.getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const connection = await db();

    const [rows] = await connection.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.status(200).json(rows[0]);
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
