const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const errorHandler = require('./middleware/errorHandler');

// Route files
const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');

const app = express();

// === Middleware ===
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// === Static File Routes ===
app.use('/css', express.static(path.join(__dirname, '../client/css')));
app.use('/assets', express.static(path.join(__dirname, '../client/assets')));
app.use('/pages', express.static(path.join(__dirname, '../client/pages')));
app.use('/js', express.static(path.join(__dirname, '../client/js'))); // optional

// === Landing Page ===
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/pages/index.html'));
});

// === API Routes ===
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

// === 404 for unmatched frontend routes (optional redirect to index.html) ===
// === Global Error Handler ===
app.use(errorHandler);

module.exports = app;
