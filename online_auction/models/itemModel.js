const db = require("../db/db");

// ✅ Create a new auction item
exports.createItem = async (data) => {
  const { title, description, image, starting_price, current_price, end_time, user_id } = data;

  await db.query(
    `INSERT INTO items (title, description, image, starting_price, current_price, end_time, user_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [title, description, image, starting_price, current_price, end_time, user_id]
  );
};

// ✅ Get all auction items
exports.getAllItems = async () => {
  const [items] = await db.query(
    `SELECT i.*, u.username AS seller
     FROM items i
     JOIN users u ON i.user_id = u.id
     ORDER BY i.created_at DESC`
  );
  return items;
};

// ✅ Get item by ID
exports.getItemById = async (itemId) => {
  const [items] = await db.query(
    `SELECT i.*, u.username AS seller
     FROM items i
     JOIN users u ON i.user_id = u.id
     WHERE i.id = ?`,
    [itemId]
  );
  return items[0];
};

// ✅ Update current price (e.g., after a new bid)
exports.updateCurrentPrice = async (itemId, newPrice) => {
  await db.query(
    `UPDATE items SET current_price = ? WHERE id = ?`,
    [newPrice, itemId]
  );
};

// ✅ Delete an item (optional, for admin)
exports.deleteItem = async (itemId) => {
  await db.query(`DELETE FROM items WHERE id = ?`, [itemId]);
};
