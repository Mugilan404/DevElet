const express = require('express');
const path = require('path');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const walletRoutes = require('./routes/walletRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const pinRoutes = require('./routes/pinRoutes'); // ✅ PIN route added

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend (HTML/CSS/JS)
app.use(express.static(path.join(__dirname, '../client')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/pin', pinRoutes); // ✅ PIN route registered

// Serve only known frontend pages
app.get(
  [
    '/', 
    '/index.html', 
    '/register.html', 
    '/dashboard.html', 
    '/login.html', 
    '/set-pin.html',        // ✅ new
    '/update-pin.html'      // ✅ new
  ],
  (req, res) => {
    res.sendFile(path.join(__dirname, '../client', req.path === '/' ? 'index.html' : req.path));
  }
);

// Fallback: 404 for unknown routes
app.use((req, res) => {
  res.status(404).send('404 Not Found');
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
