const db = require('../db');

// Get all job listings
exports.getAllJobs = (req, res) => {
  const sql = 'SELECT * FROM jobs ORDER BY posted_at DESC';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching jobs:', err.message);
      return res.status(500).json({ message: 'Server error' });
    }
    res.status(200).json(results);
  });
};

// Get a single job by ID
exports.getJobById = (req, res) => {
  const jobId = req.params.id;
  const sql = 'SELECT * FROM jobs WHERE id = ?';
  db.query(sql, [jobId], (err, results) => {
    if (err) {
      console.error('Error fetching job:', err.message);
      return res.status(500).json({ message: 'Server error' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.status(200).json(results[0]);
  });
};

// Post a new job
exports.createJob = (req, res) => {
  const { title, company, location, type, salary_range, description } = req.body;
  const posted_by = req.user.id; // from JWT middleware

  const sql = `
    INSERT INTO jobs (title, company, location, type, salary_range, description, posted_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, [title, company, location, type, salary_range, description, posted_by], (err, result) => {
    if (err) {
      console.error('Error posting job:', err.message);
      return res.status(500).json({ message: 'Server error' });
    }
    res.status(201).json({ message: 'Job posted successfully', jobId: result.insertId });
  });
};

// Delete a job (by employer)
exports.deleteJob = (req, res) => {
  const jobId = req.params.id;
  const userId = req.user.id;

  const sql = 'DELETE FROM jobs WHERE id = ? AND posted_by = ?';
  db.query(sql, [jobId, userId], (err, result) => {
    if (err) {
      console.error('Error deleting job:', err.message);
      return res.status(500).json({ message: 'Server error' });
    }
    if (result.affectedRows === 0) {
      return res.status(403).json({ message: 'Unauthorized or job not found' });
    }
    res.status(200).json({ message: 'Job deleted successfully' });
  });
};
