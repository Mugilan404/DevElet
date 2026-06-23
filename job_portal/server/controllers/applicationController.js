const db = require('../db');
const path = require('path');

// Submit a job application
exports.applyToJob = (req, res) => {
  const job_id = req.params.jobId;
  const user_id = req.user.id; // from JWT
  const { fullname, email, phone, cover_letter } = req.body;
  const resume_path = req.file ? req.file.path : null;

  if (!resume_path) {
    return res.status(400).json({ message: 'Resume upload is required' });
  }

  const sql = `
    INSERT INTO applications 
    (job_id, user_id, fullname, email, phone, resume_path, cover_letter)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [job_id, user_id, fullname, email, phone, resume_path, cover_letter],
    (err, result) => {
      if (err) {
        console.error('❌ Failed to apply:', err.message);
        return res.status(500).json({ message: 'Server error' });
      }
      res.status(201).json({ message: 'Application submitted successfully' });
    }
  );
};

// Get all applications for a specific job (for employer)
exports.getApplicationsForJob = (req, res) => {
  const jobId = req.params.jobId;

  const sql = `
    SELECT a.*, u.name as applicant_name
    FROM applications a
    JOIN users u ON a.user_id = u.id
    WHERE a.job_id = ?
    ORDER BY a.applied_at DESC
  `;

  db.query(sql, [jobId], (err, results) => {
    if (err) {
      console.error('❌ Error fetching applications:', err.message);
      return res.status(500).json({ message: 'Server error' });
    }
    res.status(200).json(results);
  });
};

// Get all applications submitted by the current user
exports.getUserApplications = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT a.*, j.title, j.company
    FROM applications a
    JOIN jobs j ON a.job_id = j.id
    WHERE a.user_id = ?
    ORDER BY a.applied_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error('❌ Error fetching user applications:', err.message);
      return res.status(500).json({ message: 'Server error' });
    }
    res.status(200).json(results);
  });
};
