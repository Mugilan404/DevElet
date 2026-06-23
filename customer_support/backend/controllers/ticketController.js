const db = require("../db");

// Create a new support ticket
const db = require("../models/db");

const db = require("../db");

exports.createTicket = (req, res) => {
  const { name, email, contact, issue } = req.body;

  if (!name || !email || !contact || !issue) {
    return res.status(400).json({ message: "All fields are required." });
  }

  const contactNumber = parseInt(contact);
  if (isNaN(contactNumber) || contactNumber.toString().length !== 10) {
    return res.status(400).json({ message: "Contact must be a valid 10-digit number." });
  }

  const createdAt = new Date().toISOString();
  const status = "Pending";

  const sql = `
    INSERT INTO tickets (name, email, contact, issue, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const values = [
    name.trim(),
    email.trim(),
    contactNumber,
    issue.trim(),
    status,
    createdAt
  ];

  console.log("📥 Creating ticket:", values);

  db.run(sql, values, function (err) {
    if (err) {
      console.error("❌ Ticket creation failed:", err.message);
      return res.status(500).json({ message: "Ticket creation failed." });
    }

    res.status(201).json({
      message: "Ticket submitted successfully.",
      ticketId: this.lastID // auto-generated integer ID
    });
  });
};


// Get all tickets (admin only)
exports.getAllTickets = (req, res) => {
  const sql = `SELECT * FROM tickets ORDER BY created_at DESC`;

  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ message: "Failed to fetch tickets." });

    res.json(rows);
  });
};

// Get tickets by email (user)
exports.getUserTickets = (req, res) => {
  const { email } = req.params;

  const sql = `SELECT * FROM tickets WHERE email = ? ORDER BY created_at DESC`;

  db.all(sql, [email], (err, rows) => {
    if (err) return res.status(500).json({ message: "Failed to fetch user's tickets." });

    res.json(rows);
  });
};

// Update ticket status (admin)
exports.updateStatus = (req, res) => {
  const { ticketId } = req.params;
  const { status } = req.body;

  const sql = `UPDATE tickets SET status = ? WHERE id = ?`;

  db.run(sql, [status, ticketId], function (err) {
    if (err) return res.status(500).json({ message: "Failed to update status." });

    if (this.changes === 0)
      return res.status(404).json({ message: "Ticket not found." });

    res.json({ message: "Ticket status updated." });
  });
};
