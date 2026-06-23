// routes/applicationRoutes.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../db');

// === Configure Multer for file uploads ===
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/resumes/');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf') {
      return cb(new Error('Only PDF files allowed'), false);
    }
    cb(null, true);
  }
});

// === POST: Apply for a Job ===
router.post('/apply', upload.single('resume'), (req, res) => {
  const { job_id, user_id, fullname, email, phone, cover_letter } = req.body;
  const resume_path = req.file ? req.file.path : null;

  if (!job_id || !user_id || !fullname || !email || !phone || !resume_path) {
    return res.status(400).json({ message: 'All required fields must be provided.' });
  }

  const sql = `
    INSERT INTO applications (job_id, user_id, fullname, email, phone, resume_path, cover_letter)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [job_id, user_id, fullname, email, phone, resume_path, cover_letter], (err, result) => {
    if (err) return res.status(500).json({ message: 'Failed to submit application', error: err });
    res.status(201).json({ message: 'Application submitted successfully', applicationId: result.insertId });
  });
});

// === GET: Applications by Job ID ===
router.get('/job/:jobId', (req, res) => {
  const { jobId } = req.params;
  const sql = 'SELECT * FROM applications WHERE job_id = ?';

  db.query(sql, [jobId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching applications.' });
    res.status(200).json(results);
  });
});

// === GET: Applications by User ID ===
router.get('/user/:userId', (req, res) => {
  const { userId } = req.params;
  const sql = 'SELECT * FROM applications WHERE user_id = ?';

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching your applications.' });
    res.status(200).json(results);
  });
});

module.exports = router;
