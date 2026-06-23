// routes/jobRoutes.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// === POST a New Job ===
router.post('/post', (req, res) => {
  const { title, company, location, type, salary_range, description, posted_by } = req.body;

  if (!title || !company || !type || !posted_by) {
    return res.status(400).json({ message: 'Required fields are missing.' });
  }

  const sql = `
    INSERT INTO jobs (title, company, location, type, salary_range, description, posted_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [title, company, location, type, salary_range, description, posted_by], (err, result) => {
    if (err) return res.status(500).json({ message: 'Job posting failed.', error: err });
    res.status(201).json({ message: 'Job posted successfully', jobId: result.insertId });
  });
});

// === GET All Jobs ===
router.get('/', (req, res) => {
  db.query('SELECT jobs.*, users.name AS poster_name FROM jobs LEFT JOIN users ON jobs.posted_by = users.id ORDER BY posted_at DESC', (err, results) => {
    if (err) return res.status(500).json({ message: 'Failed to retrieve jobs.' });
    res.status(200).json(results);
  });
});

// === GET Job by ID ===
router.get('/:id', (req, res) => {
  const jobId = req.params.id;

  db.query('SELECT * FROM jobs WHERE id = ?', [jobId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Error retrieving job.' });
    if (results.length === 0) return res.status(404).json({ message: 'Job not found.' });
    res.status(200).json(results[0]);
  });
});

// === DELETE Job by ID ===
router.delete('/:id', (req, res) => {
  const jobId = req.params.id;

  db.query('DELETE FROM jobs WHERE id = ?', [jobId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Error deleting job.' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Job not found.' });
    res.status(200).json({ message: 'Job deleted successfully.' });
  });
});

module.exports = router;
