const db = require("../db/db");
const path = require("path");

// ✅ Create a new auction
exports.createAuction = async (req, res) => {
  const { title, description, starting_price, end_time } = req.body;
  const user_id = req.session.user?.id;
  const image = req.file?.filename;

  if (!user_id || !title || !starting_price || !end_time) {
    return res.status(400).json({ message: "Missing required fields." });
  }

  try {
    await db.query(
      `INSERT INTO items (title, description, image, starting_price, current_price, end_time, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, description, image, starting_price, starting_price, end_time, user_id]
    );

    res.status(201).json({ message: "Auction created successfully." });
  } catch (err) {
    console.error("Error creating auction:", err);
    res.status(500).json({ message: "Failed to create auction." });
  }
};

exports.getActiveItems = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM items WHERE end_time > NOW() ORDER BY end_time ASC"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching active items:", err);
    res.status(500).json({ message: "Failed to load active items." });
  }
};

// ✅ Get all auction items
exports.getAllItems = async (req, res) => {
  try {
    const [items] = await db.query(
      `SELECT i.*, u.username AS seller 
       FROM items i 
       JOIN users u ON i.user_id = u.id 
       ORDER BY i.created_at DESC`
    );
    res.json(items);
  } catch (err) {
    console.error("Error fetching items:", err);
    res.status(500).json({ message: "Failed to fetch items." });
  }
};

// ✅ Get item by ID
exports.getItemById = async (req, res) => {
  const itemId = req.params.itemId;

  try {
    const [itemData] = await db.query(
      `SELECT i.*, u.username AS seller 
       FROM items i 
       JOIN users u ON i.user_id = u.id 
       WHERE i.id = ?`,
      [itemId]
    );

    if (itemData.length === 0) {
      return res.status(404).json({ message: "Item not found." });
    }

    res.json(itemData[0]);
  } catch (err) {
    console.error("Error fetching item:", err);
    res.status(500).json({ message: "Failed to fetch item." });
  }
};

// ✅ (Optional) Delete item by ID
exports.deleteItem = async (req, res) => {
  const itemId = req.params.itemId;

  try {
    await db.query("DELETE FROM items WHERE id = ?", [itemId]);
    res.json({ message: "Item deleted." });
  } catch (err) {
    console.error("Error deleting item:", err);
    res.status(500).json({ message: "Failed to delete item." });
  }
};

exports.getUserItems = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const [rows] = await db.execute(
      "SELECT * FROM items WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching user items:", err);
    res.status(500).json({ message: "Failed to fetch user's auctions." });
  }
};