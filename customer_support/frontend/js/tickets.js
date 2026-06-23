const express = require("express");
const router = express.Router();
const db = require("../db");
const jwt = require("jsonwebtoken");

// Middleware: Authenticate JWT
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. Token missing." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_secret_key");
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token." });
  }
}

// Middleware: Admin check
function isAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admins only." });
  }
  next();
}

// ✅ POST /api/tickets/create - Authenticated users can raise a ticket
router.post("/create", authenticate, (req, res) => {
  const { name, email, contact, issue } = req.body;
  const userId = parseInt(req.user.id);
  const contactNumber = parseInt(contact);

  // Validation
  if (!name || !email || !contact || !issue) {
    return res.status(400).json({ message: "All fields are required." });
  }

  if (isNaN(userId)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  if (isNaN(contactNumber) || contactNumber.toString().length !== 10) {
    return res.status(400).json({ message: "Contact must be a valid 10-digit number." });
  }

  const createdAt = new Date().toISOString();

  const sql = `
    INSERT INTO tickets (user_id, name, email, contact, issue, status, created_at)
    VALUES (?, ?, ?, ?, ?, 'open', ?)
  `;
  const values = [userId, name.trim(), email.trim(), contactNumber, issue.trim(), createdAt];

  console.log("📥 Creating ticket:", values);

  db.run(sql, values, function (err) {
    if (err) {
      console.error("❌ Insert error:", err.message);
      return res.status(500).json({ message: "Failed to create ticket." });
    }

    console.log("✅ Ticket inserted with row ID:", this.lastID);
    res.status(201).json({ message: "Ticket created", ticketId: this.lastID });
  });
});


// ✅ GET /api/tickets/my-tickets - Authenticated user gets their own tickets
router.get("/my-tickets", authenticate, (req, res) => {
  db.all(
    "SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC",
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "Failed to fetch tickets." });
      res.json(rows);
    }
  );
});

// ✅ GET /api/tickets/all - Admins get all tickets
router.get("/all", authenticate, isAdmin, (req, res) => {
  db.all("SELECT * FROM tickets ORDER BY created_at DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ message: "Failed to fetch all tickets." });
    res.json(rows);
  });
});

// ✅ PUT /api/tickets/update/:ticketId - Admin updates ticket status
router.put("/update/:ticketId", authenticate, isAdmin, (req, res) => {
  const { ticketId } = req.params;
  const { status } = req.body;

  if (!["open", "in-progress", "resolved"].includes(status)) {
    return res.status(400).json({ message: "Invalid status value." });
  }

  db.run(
    "UPDATE tickets SET status = ? WHERE id = ?",
    [status, ticketId],
    function (err) {
      if (err) return res.status(500).json({ message: "Failed to update ticket." });
      if (this.changes === 0) return res.status(404).json({ message: "Ticket not found." });
      res.json({ message: "Ticket status updated successfully." });
    }
  );
});

// ✅ GET /api/tickets/:ticketId - Public route to track ticket by ID
router.get("/:ticketId", (req, res) => {
  const { ticketId } = req.params;

  db.get(
    "SELECT id, status, issue, created_at FROM tickets WHERE id = ?",
    [ticketId],
    (err, row) => {
      if (err) {
        console.error("DB Error:", err.message);
        return res.status(500).json({ message: "Server error while fetching ticket." });
      }

      if (!row) {
        return res.status(404).json({ message: "Ticket not found." });
      }

      res.json(row);
    }
  );
});

// ✅ GET /api/tickets/user/:email - Public route to get all tickets by email
router.get("/user/:email", (req, res) => {
  const { email } = req.params;

  db.all(
    "SELECT id AS ticketID, user_id, name, email, issue, status, created_at AS createdAt FROM tickets WHERE email = ? ORDER BY created_at DESC",
    [email],
    (err, rows) => {
      if (err) {
        console.error("DB Error (user tickets):", err.message);
        return res.status(500).json({ message: "Error fetching user's tickets." });
      }

      res.json(rows || []);
    }
  );
});

module.exports = router;
