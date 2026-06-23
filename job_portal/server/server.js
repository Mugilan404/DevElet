// server.js
const app = require('./app');
const db = require('./db');
require('dotenv').config();

const PORT = process.env.PORT || 3000;

// === Connect to MySQL and Start Server ===
db.getConnection((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  } else {
    console.log('✅ Connected to MySQL database');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  }
});
