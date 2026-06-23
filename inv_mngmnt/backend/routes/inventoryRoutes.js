const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const db = require("../db");

// Middleware to verify JWT token
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Access denied: No token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("❌ Invalid token:", err.message);
    res.status(403).json({ message: "Invalid token" });
  }
};

// Get all inventory items
router.get("/", authenticate, (req, res) => {
  db.all("SELECT * FROM inventory", (err, rows) => {
    if (err) {
      console.error("❌ Failed to fetch inventory:", err.message);
      return res.status(500).json({ message: "Failed to fetch inventory" });
    }
    res.json(rows);
  });
});

// Add a new inventory item
router.post("/add", authenticate, (req, res) => {
  const { name, quantity, price } = req.body;
  console.log("📦 Add request:", { name, quantity, price });

  if (!name || quantity == null || price == null) {
    return res.status(400).json({ message: "All fields are required" });
  }

  db.run(
    "INSERT INTO inventory (name, quantity, price) VALUES (?, ?, ?)",
    [name, quantity, price],
    function (err) {
      if (err) {
        console.error("❌ Failed to insert item:", err.message);
        return res.status(500).json({ message: "Failed to add item" });
      }
      console.log("✅ Item added with ID:", this.lastID);
      res.status(201).json({ message: "Item added", itemId: this.lastID });
    }
  );
});

// Update stock
router.put("/update/:id", authenticate, (req, res) => {
  const { id } = req.params;
  const { quantity, price } = req.body;

  db.run(
    "UPDATE inventory SET quantity = ?, price = ? WHERE id = ?",
    [quantity, price, id],
    function (err) {
      if (err) {
        console.error("❌ Failed to update item:", err.message);
        return res.status(500).json({ message: "Failed to update item" });
      }
      res.json({ message: "Item updated" });
    }
  );
});

// Remove item
router.delete("/delete/:id", authenticate, (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM inventory WHERE id = ?", [id], function (err) {
    if (err) {
      console.error("❌ Failed to delete item:", err.message);
      return res.status(500).json({ message: "Failed to delete item" });
    }
    res.json({ message: "Item deleted" });
  });
});

module.exports = router;
