const express = require("express");
const router = express.Router();
const bidController = require("../controllers/bidController");
const auth = require("../middleware/authMiddleware");

// ✅ Place a bid (Authenticated users only)
router.post("/place", auth.isAuthenticated, bidController.placeBid);

// ✅ Get all bids for a specific item (Public)
router.get("/item/:itemId", bidController.getBidsByItem);

// ✅ Get all bids made by logged-in user
router.get("/user", auth.isAuthenticated, bidController.getBidsByUser);

// ✅ Admin: Get all bids on the platform
router.get("/admin/all", auth.isAdmin, bidController.getAllBids);

module.exports = router;
