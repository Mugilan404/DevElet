const db = require("../db");

// Get all inventory items
exports.getAllItems = (req, res) => {
  db.query("SELECT * FROM inventory", (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// Add a new item
exports.addItem = (req, res) => {
  const { name, quantity, price } = req.body;
  db.query(
    "INSERT INTO inventory (name, quantity, price) VALUES (?, ?, ?)",
    [name, quantity, price],
    (err) => {
      if (err) return res.status(500).json({ message: "Failed to add item" });
      res.status(201).json({ message: "Item added successfully" });
    }
  );
};

// Update existing item
exports.updateItem = (req, res) => {
  const { name, quantity, price } = req.body;
  const { id } = req.params;
  db.query(
    "UPDATE inventory SET name = ?, quantity = ?, price = ? WHERE id = ?",
    [name, quantity, price, id],
    (err) => {
      if (err) return res.status(500).json({ message: "Failed to update item" });
      res.json({ message: "Item updated successfully" });
    }
  );
};

// Delete item
exports.deleteItem = (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM inventory WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ message: "Failed to delete item" });
    res.json({ message: "Item deleted successfully" });
  });
};
