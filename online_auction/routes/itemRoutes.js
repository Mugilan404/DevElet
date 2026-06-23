const express = require("express");
const router = express.Router();
const itemController = require("../controllers/itemController");
const auth = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

// ========== Multer Config for Image Upload ==========
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../public/uploads"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1E9) + ext;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// ========== Routes ==========

// ✅ Create new auction (Authenticated)
router.post(
  "/create",
  auth.isAuthenticated,
  upload.single("image"),
  itemController.createAuction
);

// ✅ Get all active auctions (public)
router.get("/active", itemController.getActiveItems);

// ✅ Get a specific item by ID (public)
router.get("/:itemId", itemController.getItemById);

// ✅ Get items created by the logged-in user
router.get("/user/my-auctions", auth.isAuthenticated, itemController.getUserItems);

// ✅ Admin: Get all items
router.get("/admin/all", auth.isAdmin, itemController.getAllItems);

module.exports = router;
