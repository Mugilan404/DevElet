const { db } = require("../db/db");
const bcrypt = require("bcrypt");

// ✅ Register a new user
exports.register = async (req, res) => {
  const { username, email, password, confirmPassword } = req.body;

  if (!username || !email || !password || !confirmPassword) {
    return res.status(400).send("All fields are required.");
  }

  if (password !== confirmPassword) {
    return res.status(400).send("Passwords do not match.");
  }

  try {
    const connection = db();
    const [existing] = await connection.query(
      "SELECT * FROM users WHERE username = ?",
      [username]
    );

    if (existing.length > 0) {
      return res.status(409).send("Username already exists.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await connection.query(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hashedPassword]
    );

    res.redirect("/login.html");
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).send("Server error");
  }
};

// ✅ Login user
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const connection = db();
    const [users] = await connection.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      is_admin: user.is_admin
    };

    res.redirect("/dashboard.html");
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed." });
  }
};

// ✅ Logout user
exports.logout = (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: "Logout failed." });
    }
    res.clearCookie("connect.sid");
    res.redirect("/login.html"); // optional: redirect to login page
  });
};


// ✅ Get current user profile
exports.getProfile = (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Not logged in." });
  }
  res.json(req.session.user);
};

// ✅ Get all users (Admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const connection = db();
    const [rows] = await connection.execute(
      "SELECT id, username, email, is_admin FROM users"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Failed to fetch users." });
  }
};
