const express = require("express"); 
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");

// Register a new user
router.post("/register", async (req, res) => {
  const { name, email, contact, password, role = "user" } = req.body;

  if (!name || !email || !contact || !password) {
    return res.status(400).json({ message: "All fields are required." });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters long." });
  }

  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, existingUser) => {
    if (err) {
      console.error("DB Error during registration:", err.message);
      return res.status(500).json({ message: "Database error." });
    }

    if (existingUser) {
      return res.status(400).json({ message: "Email already registered." });
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);

      db.run(
        "INSERT INTO users (name, email, contact, password, role) VALUES (?, ?, ?, ?, ?)",
        [name, email, contact, hashedPassword, role],
        function (err) {
          if (err) {
            console.error("Insert Error:", err.message);
            return res.status(500).json({ message: "Registration failed." });
          }
          res.status(201).json({ message: "User registered successfully." });
        }
      );
    } catch (hashErr) {
      console.error("Hashing Error:", hashErr.message);
      res.status(500).json({ message: "Internal error during password hashing." });
    }
  });
});

// Login route
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email and password are required." });

  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
    if (err) {
      console.error("DB Error during login:", err.message);
      return res.status(500).json({ message: "Database error." });
    }

    if (!user) return res.status(401).json({ message: "Invalid credentials." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials." });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "your_secret_key",
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        contact: user.contact,
        role: user.role
      }
    });
  });
});

module.exports = router;
