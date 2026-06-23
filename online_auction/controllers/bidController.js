const db = require("../db/db");

// ✅ Place a new bid
exports.placeBid = async (req, res) => {
  const { item_id, bid_amount } = req.body;
  const user_id = req.session.user?.id;

  if (!user_id || !item_id || !bid_amount) {
    return res.status(400).json({ message: "Missing bid data." });
  }

  try {
    // Get current highest bid
    const [currentBid] = await db.query(
      "SELECT MAX(bid_amount) AS highest FROM bids WHERE item_id = ?",
      [item_id]
    );

    const highest = currentBid[0].highest || 0;

    if (parseFloat(bid_amount) <= parseFloat(highest)) {
      return res.status(400).json({ message: "Bid must be higher than current highest bid." });
    }

    await db.query(
      "INSERT INTO bids (item_id, user_id, bid_amount, created_at) VALUES (?, ?, ?, NOW())",
      [item_id, user_id, bid_amount]
    );

    res.status(201).json({ message: "Bid placed successfully." });
  } catch (err) {
    console.error("Error placing bid:", err);
    res.status(500).json({ message: "Failed to place bid." });
  }
};

// ✅ Get all bids for a specific item
exports.getBidsByItem = async (req, res) => {
  const itemId = req.params.itemId;

  try {
    const [bids] = await db.query(
      `SELECT b.id, b.bid_amount, b.created_at, u.username 
       FROM bids b 
       JOIN users u ON b.user_id = u.id 
       WHERE b.item_id = ? 
       ORDER BY b.created_at DESC`,
      [itemId]
    );
    res.json(bids);
  } catch (err) {
    console.error("Error fetching bids:", err);
    res.status(500).json({ message: "Could not fetch bids." });
  }
};

// ✅ Get all bids placed by the logged-in user
exports.getBidsByUser = async (req, res) => {
  const user_id = req.session.user?.id;

  if (!user_id) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const [bids] = await db.query(
      `SELECT b.id, b.bid_amount, b.created_at, i.title 
       FROM bids b 
       JOIN items i ON b.item_id = i.id 
       WHERE b.user_id = ? 
       ORDER BY b.created_at DESC`,
      [user_id]
    );
    res.json(bids);
  } catch (err) {
    console.error("Error fetching user bids:", err);
    res.status(500).json({ message: "Could not fetch your bids." });
  }
};

// ✅ Admin: Get all bids on the platform
exports.getAllBids = async (req, res) => {
  try {
    const [bids] = await db.query(
      `SELECT b.id, b.bid_amount, b.created_at, u.username, i.title 
       FROM bids b 
       JOIN users u ON b.user_id = u.id 
       JOIN items i ON b.item_id = i.id 
       ORDER BY b.created_at DESC`
    );
    res.json(bids);
  } catch (err) {
    console.error("Error fetching all bids:", err);
    res.status(500).json({ message: "Failed to fetch all bids." });
  }
};

