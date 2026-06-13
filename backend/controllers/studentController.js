const db = require('../config/db');

// Get student profile
exports.getProfile = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const student = await db.query(
      'SELECT id, name, email, skills, education, resume_text, created_at FROM students WHERE id = ?',
      [req.user.id]
    );

    if (student.rows.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Update student profile
exports.updateProfile = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, skills, education, resume_text } = req.body;

    await db.query(
      'UPDATE students SET name = ?, skills = ?, education = ?, resume_text = ? WHERE id = ?',
      [name, skills, education, resume_text, req.user.id]
    );
    
    // Fetch newly updated student details
    const updatedStudentInfo = await db.query(
      'SELECT id, name, email, skills, education, resume_text, created_at FROM students WHERE id = ?',
      [req.user.id]
    );

    res.json({ message: 'Profile updated successfully', profile: updatedStudentInfo.rows[0] });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Get a student's own application history
exports.getMyApplications = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const results = await db.query(
      `SELECT a.id, a.score, a.applied_at,
              j.title AS job_title, j.skills_required,
              r.email AS recruiter_email
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN recruiters r ON j.recruiter_id = r.id
       WHERE a.student_id = ?
       ORDER BY a.applied_at DESC`,
      [req.user.id]
    );

    res.json(results.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
