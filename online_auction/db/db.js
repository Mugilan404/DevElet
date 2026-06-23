// db/db.js
const mysql = require("mysql2/promise");
const config = require("../config");

let dbConnection = null;

// Initialize and setup the database
async function initDatabase() {
  try {
    // 1. Connect to MySQL server (no database yet)
    const tempConn = await mysql.createConnection({
      host: config.db.host,
      user: config.db.user,
      password: config.db.password,
      port: config.db.port,
    });

    // 2. Create database if not exists
    await tempConn.query(`CREATE DATABASE IF NOT EXISTS \`${config.db.database}\``);
    await tempConn.end();

    // 3. Connect to the created database
    dbConnection = await mysql.createConnection(config.db);
    console.log("✅ Connected to MySQL database:", config.db.database);

    // 4. Create tables
    await dbConnection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await dbConnection.query(`
      CREATE TABLE IF NOT EXISTS items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        image VARCHAR(255),
        starting_price DECIMAL(10,2) NOT NULL,
        current_price DECIMAL(10,2) DEFAULT 0,
        end_time DATETIME NOT NULL,
        status ENUM('active', 'sold', 'cancelled') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await dbConnection.query(`
      CREATE TABLE IF NOT EXISTS bids (
        id INT AUTO_INCREMENT PRIMARY KEY,
        item_id INT NOT NULL,
        user_id INT NOT NULL,
        bid_amount DECIMAL(10,2) NOT NULL,
        bid_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

  } catch (error) {
    console.error("❌ Error initializing DB:", error);
    throw error;
  }
}

// Getter to use the active DB connection
function db() {
  if (!dbConnection) {
    throw new Error("Database not initialized. Call initDatabase() first.");
  }
  return dbConnection;
}

module.exports = {
  initDatabase,
  db
};
