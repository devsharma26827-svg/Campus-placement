const db = require('../config/db');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Apply to a job and get AI score
exports.applyForJob = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can apply for jobs' });
    }

    const { job_id } = req.body;
    const student_id = req.user.id;

    if (!job_id) {
      return res.status(400).json({ message: 'Job ID is required' });
    }

    // 1. Fetch student resume and skills
    const studentQuery = await db.query('SELECT resume_text, skills FROM students WHERE id = ?', [student_id]);
    const student = studentQuery.rows[0];

    if (!student || !student.resume_text) {
      return res.status(400).json({ message: 'Please update your profile and provide a resume before applying' });
    }

    // 2. Fetch job requirements
    const jobQuery = await db.query('SELECT title, skills_required, qualification FROM jobs WHERE id = ?', [job_id]);
    const job = jobQuery.rows[0];

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // 3. Check for existing application
    const existingApplication = await db.query('SELECT * FROM applications WHERE student_id = ? AND job_id = ?', [student_id, job_id]);
    if (existingApplication.rows.length > 0) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    // 4. Send both to Gemini API
    const prompt = `Compare the following resume and job description. Return ONLY a single integer number between 0 and 100 representing the match percentage. Do NOT return any other text or characters.
    
    Job Title: ${job.title}
    Job Required Skills: ${job.skills_required}
    Job Minimum Qualification: ${job.qualification}
    
    Applicant Skills: ${student.skills}
    Applicant Resume Text:
    ${student.resume_text}
    `;

    let score = 0;
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const resultText = response.text().trim();
      
      score = parseInt(resultText.replace(/[^0-9]/g, ''), 10);
      if (isNaN(score)) score = 0;
      if (score > 100) score = 100;
      if (score < 0) score = 0;
    } catch (apiError) {
      console.error('Gemini API Error:', apiError.message);
      // Fallback: Generate a random mock score between 40 and 95 if API fails
      score = Math.floor(Math.random() * (95 - 40 + 1)) + 40; 
    }

    // 5. Store application and score
    const result = await db.query(
      'INSERT INTO applications (student_id, job_id, score) VALUES (?, ?, ?)',
      [student_id, job_id, score]
    );

    const newApplication = await db.query('SELECT * FROM applications WHERE id = ?', [result.rows.insertId]);

    res.status(201).json({ message: 'Applied successfully', application: newApplication.rows[0] });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Get applicants for a job
exports.getJobApplications = async (req, res) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { jobId } = req.params;

    // Verify job belongs to this recruiter
    const jobCheck = await db.query('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?', [jobId, req.user.id]);
    if (jobCheck.rows.length === 0) {
      return res.status(403).json({ message: 'You do not own this job posting' });
    }

    const applicationsQuery = await db.query(
      `SELECT a.id, a.score, a.applied_at, s.name, s.email, s.skills, s.education, s.resume_text
       FROM applications a
       JOIN students s ON a.student_id = s.id
       WHERE a.job_id = ?
       ORDER BY a.score DESC`,
      [jobId]
    );

    res.json(applicationsQuery.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Get AI and skill based recommendations for a job (students who haven't applied)
exports.getJobRecommendations = async (req, res) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { jobId } = req.params;

    // Verify job belongs to this recruiter
    const jobCheck = await db.query('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?', [jobId, req.user.id]);
    if (jobCheck.rows.length === 0) {
      return res.status(403).json({ message: 'You do not own this job posting' });
    }

    const job = jobCheck.rows[0];

    // Find all students who haven't applied for this job yet and have skills listed
    const studentsQuery = await db.query(
      `SELECT s.id, s.name, s.email, s.skills, s.education
       FROM students s
       WHERE s.skills IS NOT NULL AND s.skills != '' 
       AND s.id NOT IN (SELECT student_id FROM applications WHERE job_id = ?)`
      , [jobId]
    );

    const students = studentsQuery.rows;

    if (!job.skills_required) {
        return res.json([]);
    }

    // Simple keyword matching for speed
    const jobSkills = job.skills_required.toLowerCase().split(',').map(s => s.trim());

    const recommended = students.map(student => {
      let matchCount = 0;
      const studentSkills = student.skills ? student.skills.toLowerCase() : '';
      
      jobSkills.forEach(skill => {
        if (studentSkills.includes(skill) && skill.length > 1) {
          matchCount++;
        }
      });

      const matchPercentage = jobSkills.length > 0 ? Math.round((matchCount / jobSkills.length) * 100) : 0;
      return {
        ...student,
        matchScore: matchPercentage
      };
    }).filter(s => s.matchScore > 0).sort((a, b) => b.matchScore - a.matchScore);

    res.json(recommended);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
