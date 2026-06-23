// models/Application.js
const db = require('../db');

const Application = {
  // Submit a new job application
  submit: (data, callback) => {
    const { job_id, user_id, fullname, email, phone, resume_path, cover_letter } = data;

    const sql = `
      INSERT INTO applications (job_id, user_id, fullname, email, phone, resume_path, cover_letter)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [job_id, user_id, fullname, email, phone, resume_path, cover_letter], callback);
  },

  // Get all applications for a specific job
  getByJobId: (jobId, callback) => {
    const sql = 'SELECT * FROM applications WHERE job_id = ? ORDER BY applied_at DESC';
    db.query(sql, [jobId], callback);
  },

  // Get all applications submitted by a specific user
  getByUserId: (userId, callback) => {
    const sql = 'SELECT * FROM applications WHERE user_id = ? ORDER BY applied_at DESC';
    db.query(sql, [userId], callback);
  },

  // Optional: Get application by ID
  getById: (id, callback) => {
    const sql = 'SELECT * FROM applications WHERE id = ?';
    db.query(sql, [id], callback);
  },

  // Optional: Delete an application
  deleteById: (id, callback) => {
    const sql = 'DELETE FROM applications WHERE id = ?';
    db.query(sql, [id], callback);
  }
};

module.exports = Application;
