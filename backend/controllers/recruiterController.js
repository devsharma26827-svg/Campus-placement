const db = require('../config/db');

// GET /api/recruiter/top-candidates
// Returns top 10 students sorted by their average AI score across all applications
const getTopCandidates = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        s.id,
        s.name,
        s.email,
        s.skills,
        s.education,
        ROUND(AVG(a.score), 1) AS avg_score,
        COUNT(a.id) AS application_count
      FROM students s
      JOIN applications a ON s.id = a.student_id
      WHERE a.score IS NOT NULL
      GROUP BY s.id, s.name, s.email, s.skills, s.education
      ORDER BY avg_score DESC
      LIMIT 10
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching top candidates:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/recruiter/profile
// Returns recruiter's own profile — reads from 'recruiters' table
const getProfile = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, name, email, 'recruiter' AS role, created_at FROM recruiters WHERE id = ?`,
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Recruiter not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching recruiter profile:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/recruiter/profile
// Allows recruiter to update their name
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name cannot be empty' });
    }
    await db.query(
      `UPDATE recruiters SET name = ? WHERE id = ?`,
      [name.trim(), req.user.id]
    );
    res.json({ message: 'Profile updated successfully', name: name.trim() });
  } catch (err) {
    console.error('Error updating recruiter profile:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/recruiter/stats
// Returns stats: total jobs posted, total applicants, avg score across jobs
const getStats = async (req, res) => {
  try {
    const jobsResult = await db.query(
      `SELECT COUNT(*) as total_jobs FROM jobs WHERE recruiter_id = ?`,
      [req.user.id]
    );

    const applicantsResult = await db.query(
      `SELECT COUNT(a.id) as total_applicants, ROUND(AVG(a.score), 1) as avg_score
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE j.recruiter_id = ?`,
      [req.user.id]
    );

    res.json({
      total_jobs: jobsResult.rows[0]?.total_jobs || 0,
      total_applicants: applicantsResult.rows[0]?.total_applicants || 0,
      avg_score: applicantsResult.rows[0]?.avg_score || 0,
    });
  } catch (err) {
    console.error('Error fetching recruiter stats:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getTopCandidates, getProfile, updateProfile, getStats };
