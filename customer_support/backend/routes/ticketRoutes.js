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

// Middleware: Admin-only check
function isAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Only admins can access this." });
  }
  next();
}

// Shared logic for ticket creation
function handleTicketCreation(req, res) {
  const { name, email, contact, issue } = req.body;
  const userId = parseInt(req.user.id);
  const contactNumber = parseInt(contact);

  // Validate required fields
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
  const status = "open";

  // No need to insert into 'id' column; it will auto-increment
  const sql = `
    INSERT INTO tickets (user_id, name, email, contact, issue, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  const values = [userId, name.trim(), email.trim(), contactNumber, issue.trim(), status, createdAt];

  console.log("📥 Creating ticket:", values);

  db.run(sql, values, function (err) {
    if (err) {
      console.error("❌ DB Error:", err.message);
      return res.status(500).json({ message: "Ticket creation failed." });
    }

    res.status(201).json({ message: "Ticket created successfully", ticketId: this.lastID });
  });
}


// Routes

// ✅ POST /api/tickets/create
router.post("/create", authenticate, handleTicketCreation);

// ✅ POST /api/tickets/
router.post("/", authenticate, handleTicketCreation);

// ✅ GET /api/tickets/my-tickets
router.get("/my-tickets", authenticate, (req, res) => {
  db.all(
    "SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC",
    [req.user.id],
    (err, rows) => {
      if (err) {
        console.error("Fetch Error:", err.message);
        return res.status(500).json({ message: "Failed to fetch your tickets." });
      }
      res.json(rows);
    }
  );
});

// ✅ GET /api/tickets/all
router.get("/all", authenticate, isAdmin, (req, res) => {
  db.all("SELECT * FROM tickets ORDER BY created_at DESC", [], (err, rows) => {
    if (err) {
      console.error("DB Error:", err.message);
      return res.status(500).json({ message: "Failed to fetch all tickets." });
    }
    res.json(rows);
  });
});

// ✅ PUT /api/tickets/update/:ticketId
router.put("/update/:ticketId", authenticate, isAdmin, (req, res) => {
  const { ticketId } = req.params;
  const { status } = req.body;

  console.log("Incoming update:", { ticketId, status });

  if (!status) {
    return res.status(400).json({ message: "Status is required." });
  }

  db.run(
    "UPDATE tickets SET status = ? WHERE id = ?",
    [status, ticketId],
    function (err) {
      if (err) {
        console.error("Update Error:", err.message);
        return res.status(500).json({ message: "Failed to update ticket." });
      }

      if (this.changes === 0) {
        console.warn("❌ No matching ticket ID found in DB:", ticketId);
        return res.status(404).json({ message: "Ticket not found." });
      }

      res.json({ message: "Ticket status updated successfully." });
    }
  );
});


// ✅ GET /api/tickets/:ticketId — Public route to track ticket status
router.get("/:ticketId", (req, res) => {
  const { ticketId } = req.params;

  db.get(
    "SELECT id, status, issue, created_at FROM tickets WHERE id = ?",
    [ticketId],
    (err, row) => {
      if (err) {
        console.error("Track Error:", err.message);
        return res.status(500).json({ message: "Failed to retrieve ticket." });
      }
      if (!row) {
        return res.status(404).json({ message: "Ticket not found." });
      }
      res.json(row);
    }
  );
});

module.exports = router;
