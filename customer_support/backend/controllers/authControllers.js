const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");

// Register a new user or admin
exports.register = (req, res) => {
  const { name, email, contact, password, role } = req.body;

  // Check for missing fields
  if (!name || !email || !contact || !password || !role) {
    return res.status(400).json({ message: "All fields are required." });
  }

  // Hash the password
  const hashedPassword = bcrypt.hashSync(password, 10);

  // SQL query to insert user
  const sql = `INSERT INTO users (name, email, contact, password, role) VALUES (?, ?, ?, ?, ?)`;

  db.run(sql, [name, email, contact, hashedPassword, role], function (err) {
    if (err) {
      console.error("DB Error:", err); // <-- Added for debugging
      if (err.message.includes("UNIQUE constraint")) {
        return res.status(400).json({ message: "Email already registered." });
      }
      return res.status(500).json({ message: "Registration failed.", error: err.message });
    }
    res.status(201).json({ message: "Registration successful." });
  });
};

// Login for user or admin
exports.login = (req, res) => {
  const { email, password } = req.body;

  // Basic validation
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const sql = `SELECT * FROM users WHERE email = ?`;

  db.get(sql, [email], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isValidPassword = bcrypt.compareSync(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, name: user.name, role: user.role },
      process.env.JWT_SECRET || "your_secret_key",
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  });
};
