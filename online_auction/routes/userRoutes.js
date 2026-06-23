const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const auth = require("../middleware/authMiddleware");

// ✅ Register new user
router.post("/register", userController.register);

// ✅ Login user
router.post("/login", userController.login);

// ✅ Logout user
router.get("/logout", userController.logout);

// ✅ Get logged-in user's profile
router.get("/profile", auth.isAuthenticated, userController.getProfile);

// ✅ Admin: Get all registered users
router.get("/admin/all", auth.isAdmin, userController.getAllUsers);

module.exports = router;
