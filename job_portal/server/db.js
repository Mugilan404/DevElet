// db.js
const mysql = require('mysql2');
require('dotenv').config({ path: '../.env' });

console.log('ENV CHECK:', process.env.DB_USER, process.env.DB_PASSWORD);

// Step 1: Create a temporary connection to create DB
const bootstrapConnection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  multipleStatements: true
});

// Step 2: Create database and tables if not exist
bootstrapConnection.connect((err) => {
  if (err) {
    console.error('❌ Error connecting to MySQL:', err.message);
    process.exit(1);
  }

  console.log('✅ Connected to MySQL');

  const initSQL = `
    CREATE DATABASE IF NOT EXISTS jobquest;
    USE jobquest;

    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('jobseeker', 'employer') NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(100) NOT NULL,
      company VARCHAR(100) NOT NULL,
      location VARCHAR(100),
      type ENUM('full-time', 'part-time', 'internship', 'contract') NOT NULL,
      salary_range VARCHAR(50),
      description TEXT,
      posted_by INT,
      posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      job_id INT,
      user_id INT,
      fullname VARCHAR(100),
      email VARCHAR(100),
      phone VARCHAR(20),
      resume_path VARCHAR(255),
      cover_letter TEXT,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  bootstrapConnection.query(initSQL, (err) => {
    if (err) {
      console.error('❌ Failed to initialize database:', err.message);
      process.exit(1);
    }
    console.log('✅ Database & tables initialized');
    bootstrapConnection.end(); // close bootstrap connection
  });
});

// Step 3: Create a pool for normal usage
const pool = mysql.createPool({
  connectionLimit: 10,
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

module.exports = pool;
