const db = require('../config/db');

// Create a new job post
exports.createJob = async (req, res) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Only recruiters can post jobs' });
    }

    const { title, skills_required, qualification } = req.body;

    if (!title || !skills_required || !qualification) {
      return res.status(400).json({ message: 'Please provide all job details' });
    }

    const result = await db.query(
      'INSERT INTO jobs (recruiter_id, title, skills_required, qualification) VALUES (?, ?, ?, ?)',
      [req.user.id, title, skills_required, qualification]
    );

    const insertedJob = await db.query('SELECT * FROM jobs WHERE id = ?', [result.rows.insertId]);

    res.status(201).json({ message: 'Job created successfully', job: insertedJob.rows[0] });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Get all jobs
exports.getJobs = async (req, res) => {
  try {
    // Both students and recruiters can see jobs
    // Optionally we can filter jobs by recruiter_id if role is recruiter
    let query = 'SELECT jobs.*, recruiters.email as recruiter_email FROM jobs JOIN recruiters ON jobs.recruiter_id = recruiters.id ORDER BY jobs.created_at DESC';
    let values = [];

    if (req.user.role === 'recruiter') {
      query = 'SELECT jobs.*, recruiters.email as recruiter_email FROM jobs JOIN recruiters ON jobs.recruiter_id = recruiters.id WHERE jobs.recruiter_id = ? ORDER BY jobs.created_at DESC';
      values = [req.user.id];
    }

    const jobs = await db.query(query, values);
    res.json(jobs.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
