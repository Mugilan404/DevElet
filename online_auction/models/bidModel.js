const db = require("../db");

// PLACE A BID
exports.placeBid = async ({ itemId, userId, bidAmount }) => {
  const sql = `INSERT INTO bids (item_id, user_id, bid_amount) VALUES (?, ?, ?)`;
  await db.promise().query(sql, [itemId, userId, bidAmount]);
};

// GET BIDS BY ITEM
exports.getBidsByItemId = async (itemId) => {
  const sql = `
    SELECT b.id, b.bid_amount, b.bid_time, u.username
    FROM bids b
    JOIN users u ON b.user_id = u.id
    WHERE b.item_id = ?
    ORDER BY b.bid_time DESC
  `;
  const [rows] = await db.promise().query(sql, [itemId]);
  return rows;
};

// GET BIDS BY USER
exports.getBidsByUserId = async (userId) => {
  const sql = `
    SELECT b.id, b.bid_amount, b.bid_time, i.title, i.id AS item_id
    FROM bids b
    JOIN items i ON b.item_id = i.id
    WHERE b.user_id = ?
    ORDER BY b.bid_time DESC
  `;
  const [rows] = await db.promise().query(sql, [userId]);
  return rows;
};

// GET HIGHEST BID FOR ITEM
exports.getHighestBid = async (itemId) => {
  const sql = `SELECT MAX(bid_amount) AS maxBid FROM bids WHERE item_id = ?`;
  const [[row]] = await db.promise().query(sql, [itemId]);
  return row?.maxBid || 0;
};

// GET ALL BIDS (ADMIN)
exports.getAllBids = async () => {
  const sql = `
    SELECT b.id, b.bid_amount, b.bid_time, i.title, u.username
    FROM bids b
    JOIN items i ON b.item_id = i.id
    JOIN users u ON b.user_id = u.id
    ORDER BY b.bid_time DESC
  `;
  const [rows] = await db.promise().query(sql);
  return rows;
};
