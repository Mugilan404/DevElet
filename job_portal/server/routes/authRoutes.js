// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
//const authenticate = require('../middleware/auth');

// Register a new user
router.post('/register', authController.register);

// Login user
router.post('/login', authController.login);

// (Optional) Get current logged-in user (only if JWT implemented)
//router.get('/getCurrentUser', authenticate, authController.getCurrentUser);

module.exports = router;
