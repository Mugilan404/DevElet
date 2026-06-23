// models/Job.js
const db = require('../db');

const Job = {
  // Create a new job post
  create: (jobData, callback) => {
    const { title, company, location, type, salary_range, description, posted_by } = jobData;
    const sql = `
      INSERT INTO jobs (title, company, location, type, salary_range, description, posted_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [title, company, location, type, salary_range, description, posted_by], callback);
  },

  // Get all job listings
  getAll: (callback) => {
    const sql = `
      SELECT jobs.*, users.name AS poster_name 
      FROM jobs 
      LEFT JOIN users ON jobs.posted_by = users.id
      ORDER BY posted_at DESC
    `;
    db.query(sql, callback);
  },

  // Get job by ID
  getById: (id, callback) => {
    const sql = 'SELECT * FROM jobs WHERE id = ?';
    db.query(sql, [id], callback);
  },

  // Delete job by ID
  deleteById: (id, callback) => {
    const sql = 'DELETE FROM jobs WHERE id = ?';
    db.query(sql, [id], callback);
  },

  // Get jobs by user (employer)
  getByPosterId: (userId, callback) => {
    const sql = 'SELECT * FROM jobs WHERE posted_by = ? ORDER BY posted_at DESC';
    db.query(sql, [userId], callback);
  }
};

module.exports = Job;
