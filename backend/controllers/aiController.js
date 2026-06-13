const db = require('../config/db');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI client
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// Helper function to call Gemini
const generateAIResponse = async (prompt, systemInstruction = '') => {
  if (!genAI) {
    throw new Error('Gemini API key is not configured.');
  }
  
  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    generationConfig: { responseMimeType: "application/json" }
  });
  
  const result = await model.generateContent(
    systemInstruction ? { contents: [{ role: 'user', parts: [{ text: prompt }] }], systemInstruction } : prompt
  );
  
  const response = await result.response;
  return response.text().trim();
};

// Clean and parse JSON response from Gemini
const cleanAndParseJSON = (text, fallback) => {
  try {
    // Remove markdown code block markers if present
    const cleanedText = text
      .replace(/^```json\s*/i, '')
      .replace(/```\s*$/, '')
      .trim();
    return JSON.parse(cleanedText);
  } catch (err) {
    console.error('Failed to parse AI response as JSON. Original text:', text, err);
    return fallback;
  }
};

// 1. Resume & ATS Analyzer
exports.analyzeResume = async (req, res) => {
  try {
    const studentId = req.user.id;
    const studentQuery = await db.query('SELECT name, skills, education, resume_text FROM students WHERE id = ?', [studentId]);
    const student = studentQuery.rows[0];

    if (!student || !student.resume_text) {
      return res.status(400).json({ message: 'Please update your profile with your resume text first.' });
    }

    const prompt = `
      You are an expert HR Manager and Senior Tech Recruiter.
      Audit the following student profile and resume for ATS (Applicant Tracking System) compatibility and recruiter appeal.
      
      Student Name: ${student.name}
      Reported Skills: ${student.skills}
      Education: ${student.education}
      
      Resume text:
      ${student.resume_text}

      Analyze and return a JSON object with this exact structure:
      {
        "atsScore": 75,
        "strengths": ["Clear formatting", "Strong skills list"],
        "weaknesses": ["Lack of metrics for impact", "No clear section for projects"],
        "missingKeywords": ["Redux", "REST APIs", "Unit Testing"],
        "formattingTips": ["Use active action verbs", "Keep sections clearly separated"],
        "summary": "This resume has good technical skills but needs quantified achievements."
      }
      
      Respond with ONLY the valid raw JSON object. Do not wrap in markdown or any other explanation.
    `;

    let report;
    if (genAI) {
      try {
        const responseText = await generateAIResponse(prompt, 'You are a professional ATS and Resume Analysis bot.');
        report = cleanAndParseJSON(responseText, getMockResumeAnalysis(student));
      } catch (err) {
        console.error('Gemini Resume Analysis error, falling back:', err.message);
        report = getMockResumeAnalysis(student);
      }
    } else {
      report = getMockResumeAnalysis(student);
    }

    res.json(report);
  } catch (error) {
    console.error('Error in analyzeResume:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// 2. Skill Gap & Roadmap Generator
exports.analyzeSkillGap = async (req, res) => {
  try {
    const { targetRole } = req.body;
    if (!targetRole) {
      return res.status(400).json({ message: 'Please specify a target job role' });
    }

    const studentId = req.user.id;
    const studentQuery = await db.query('SELECT skills FROM students WHERE id = ?', [studentId]);
    const student = studentQuery.rows[0];
    const currentSkills = student ? student.skills : '';

    const prompt = `
      You are an elite career development specialist.
      Compare the student's current skills to the industry-standard requirements for the target role: "${targetRole}".
      
      Student's Current Skills: ${currentSkills}
      
      Perform a skill gap analysis and return a JSON object with this exact structure:
      {
        "matchPercentage": 65,
        "matchingSkills": ["HTML", "React"],
        "missingSkills": ["Node.js", "Express", "MongoDB", "REST APIs"],
        "analysisSummary": "You have a solid frontend foundation but lack the backend tools needed for full stack development.",
        "recommendedResources": [
          {
            "skillName": "Node.js",
            "resourceType": "Official Doc / Tutorial",
            "title": "Node.js Dev Guide",
            "url": "https://nodejs.org/en/docs/"
          },
          {
            "skillName": "Express",
            "resourceType": "Course",
            "title": "MDN Express Tutorial",
            "url": "https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs"
          }
        ]
      }
      
      Respond with ONLY the valid raw JSON object.
    `;

    let analysis;
    if (genAI) {
      try {
        const responseText = await generateAIResponse(prompt, 'You are a professional Skill Gap Analyst bot.');
        analysis = cleanAndParseJSON(responseText, getMockSkillGap(currentSkills, targetRole));
      } catch (err) {
        console.error('Gemini Skill Gap error, falling back:', err.message);
        analysis = getMockSkillGap(currentSkills, targetRole);
      }
    } else {
      analysis = getMockSkillGap(currentSkills, targetRole);
    }

    res.json(analysis);
  } catch (error) {
    console.error('Error in analyzeSkillGap:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// 3. Learning Roadmap Generator
exports.generateRoadmap = async (req, res) => {
  try {
    const { targetRole, missingSkills } = req.body;
    if (!targetRole || !missingSkills) {
      return res.status(400).json({ message: 'Please specify targetRole and missingSkills array' });
    }

    const skillsArray = Array.isArray(missingSkills) ? missingSkills : missingSkills.split(',').map(s => s.trim());

    const prompt = `
      You are a tech education curriculum designer.
      Generate a step-by-step weekly personalized learning roadmap (4 weeks) for the target role: "${targetRole}".
      Focus on teaching these missing skills: ${skillsArray.join(', ')}.
      
      Return a JSON object with this exact structure:
      {
        "role": "${targetRole}",
        "weeks": [
          {
            "weekNumber": 1,
            "title": "Introduction to server-side dev with Node.js",
            "topics": ["Event loop", "Core modules", "NPM and packages"],
            "tasks": ["Build a simple HTTP file server", "Write script to parse CLI inputs"],
            "resource": "Official Node.js Docs (https://nodejs.org)"
          },
          {
            "weekNumber": 2,
            "title": "Express Framework & Routing",
            "topics": ["Middleware", "RESTful routing", "Request/Response lifecycle"],
            "tasks": ["Build a simple CRUD API for a todo app", "Add error-handling middleware"],
            "resource": "Express.js Guide (https://expressjs.com)"
          }
        ]
      }
      Provide exactly 4 weeks of structured learning.
      Respond with ONLY the valid raw JSON object.
    `;

    let roadmap;
    if (genAI) {
      try {
        const responseText = await generateAIResponse(prompt, 'You are an educational designer.');
        roadmap = cleanAndParseJSON(responseText, getMockRoadmap(targetRole, skillsArray));
      } catch (err) {
        console.error('Gemini Roadmap error, falling back:', err.message);
        roadmap = getMockRoadmap(targetRole, skillsArray);
      }
    } else {
      roadmap = getMockRoadmap(targetRole, skillsArray);
    }

    res.json(roadmap);
  } catch (error) {
    console.error('Error in generateRoadmap:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// 4. Career Recommendation Engine
exports.recommendCareers = async (req, res) => {
  try {
    const studentId = req.user.id;
    const studentQuery = await db.query('SELECT skills, resume_text, education FROM students WHERE id = ?', [studentId]);
    const student = studentQuery.rows[0];
    const skills = student ? student.skills : '';
    const resume = student ? student.resume_text : '';

    const prompt = `
      You are an AI Career Path Discovery Guide.
      Based on the student's skills, education, and resume text, recommend the top 3 best career paths they should focus on.
      
      Skills: ${skills}
      Education: ${student ? student.education : ''}
      Resume: ${resume ? resume.substring(0, 1000) : ''}
      
      Return a JSON object with this exact structure:
      {
        "recommendations": [
          {
            "role": "Frontend Developer",
            "fitScore": 90,
            "why": "Because you have extensive skills in React and HTML/CSS shown in your profile.",
            "marketDemand": "High",
            "salaryProjection": "$85,000 - $110,000"
          }
        ]
      }
      Respond with ONLY the valid raw JSON object.
    `;

    let recommendations;
    if (genAI) {
      try {
        const responseText = await generateAIResponse(prompt, 'You are a career counseling assistant.');
        recommendations = cleanAndParseJSON(responseText, getMockCareers(skills));
      } catch (err) {
        console.error('Gemini Recommendations error, falling back:', err.message);
        recommendations = getMockCareers(skills);
      }
    } else {
      recommendations = getMockCareers(skills);
    }

    res.json(recommendations);
  } catch (error) {
    console.error('Error in recommendCareers:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// 5. AI Career Mentor Chat
exports.mentorChat = async (req, res) => {
  try {
    const { question, history } = req.body;
    if (!question) {
      return res.status(400).json({ message: 'Question is required' });
    }

    const studentId = req.user.id;
    const studentQuery = await db.query('SELECT name, skills FROM students WHERE id = ?', [studentId]);
    const student = studentQuery.rows[0] || { name: 'Student', skills: '' };

    const prompt = `
      You are a friendly, highly experienced AI Career Mentor and Placement Officer at a top-tier technical university.
      The student's name is ${student.name}. Their current skills: ${student.skills}.
      
      Chat History:
      ${JSON.stringify(history || [])}
      
      Student's new message: "${question}"
      
      Provide a helpful, motivating, and highly practical reply. Offer actionable suggestions, interview advice, or placement strategies.
      Return a JSON object with this exact structure:
      {
        "answer": "Your reply message here...",
        "actionItems": ["Action item 1 to work on", "Action item 2..."]
      }
      Respond with ONLY the valid raw JSON object.
    `;

    let response;
    if (genAI) {
      try {
        const responseText = await generateAIResponse(prompt, 'You are a professional university placement coach.');
        response = cleanAndParseJSON(responseText, getMockMentorReply(question, student.name));
      } catch (err) {
        console.error('Gemini Mentor Chat error, falling back:', err.message);
        response = getMockMentorReply(question, student.name);
      }
    } else {
      response = getMockMentorReply(question, student.name);
    }

    res.json(response);
  } catch (error) {
    console.error('Error in mentorChat:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// 6. Generate Mock Interview Questions
exports.generateMockInterview = async (req, res) => {
  try {
    const { role } = req.body;
    if (!role) {
      return res.status(400).json({ message: 'Role is required' });
    }

    const prompt = `
      You are an expert technical interviewer at a tier-1 tech company.
      Generate 5 technical interview questions for the role of: "${role}".
      Include a mix of basic conceptual, intermediate scripting/system design, and algorithmic questions.
      
      Return a JSON object with this exact structure:
      {
        "role": "${role}",
        "questions": [
          {
            "id": 1,
            "question": "Explain the difference between SQL and NoSQL databases. When would you use which?"
          },
          {
            "id": 2,
            "question": "What is middleware in Express.js and how does it work?"
          }
        ]
      }
      Provide exactly 5 questions.
      Respond with ONLY the valid raw JSON object.
    `;

    let interview;
    if (genAI) {
      try {
        const responseText = await generateAIResponse(prompt, 'You are a technical interviewer.');
        interview = cleanAndParseJSON(responseText, getMockInterviewQuestions(role));
      } catch (err) {
        console.error('Gemini Mock Interview error, falling back:', err.message);
        interview = getMockInterviewQuestions(role);
      }
    } else {
      interview = getMockInterviewQuestions(role);
    }

    res.json(interview);
  } catch (error) {
    console.error('Error in generateMockInterview:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// 7. Evaluate Mock Interview Answer
exports.evaluateInterview = async (req, res) => {
  try {
    const { role, question, answer } = req.body;
    if (!role || !question || !answer) {
      return res.status(400).json({ message: 'role, question, and answer are required' });
    }

    const prompt = `
      You are an expert technical interviewer grading candidates for a "${role}" position.
      Evaluate the candidate's answer to the interview question below.
      
      Question: "${question}"
      Candidate Answer: "${answer}"
      
      Provide a rigorous evaluation. Score it from 0 to 10.
      Return a JSON object with this exact structure:
      {
        "score": 7,
        "strengths": "Understood the basic conceptual differences and named typical use cases.",
        "gaps": "Did not explain indexing differences or scalability trade-offs.",
        "improvementTips": "Mention ACID compliance vs. eventual consistency next time.",
        "idealAnswer": "SQL databases are relational, table-based, and structured, ideal for transactions (ACID). NoSQL are non-relational, document/key-value based, scale horizontally, and ideal for unstructured data."
      }
      Respond with ONLY the valid raw JSON object.
    `;

    let evaluation;
    if (genAI) {
      try {
        const responseText = await generateAIResponse(prompt, 'You are a professional coding grading system.');
        evaluation = cleanAndParseJSON(responseText, getMockEvaluation(question, answer));
      } catch (err) {
        console.error('Gemini Evaluation error, falling back:', err.message);
        evaluation = getMockEvaluation(question, answer);
      }
    } else {
      evaluation = getMockEvaluation(question, answer);
    }

    res.json(evaluation);
  } catch (error) {
    console.error('Error in evaluateInterview:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// ==========================================
// MOCK DATA GENERATOR FALLBACKS (RELIABILITY)
// ==========================================

function getMockResumeAnalysis(student) {
  const name = student.name || 'Student';
  const hasSkills = student.skills && student.skills.length > 5;
  const score = hasSkills ? 72 : 45;
  
  return {
    atsScore: score,
    strengths: [
      "Contact information is clearly present",
      hasSkills ? "Core technical skills are listed explicitly" : "Has simple listing format",
      "Correct section layout headers used"
    ],
    weaknesses: [
      "Lack of measurable metrics (e.g., 'improved performance by 30%')",
      "No clear portfolio links or projects described with active verbs",
      !hasSkills ? "Technical skills list is empty or too short" : "Missing modern framework architectures"
    ],
    missingKeywords: [
      "Redux Toolkit", "RESTful APIs", "JWT Authentication", "Unit Testing (Jest)", "Git & GitHub workflows"
    ],
    formattingTips: [
      "Begin every project bullet point with a strong action verb (e.g., 'Engineered', 'Optimized')",
      "Replace text paragraphs with bullet points for easier ATS scanner indexing",
      "List work/project history in reverse-chronological order"
    ],
    summary: `Hi ${name}, your resume has a decent foundation but lacks the project depth and metric-driven achievements that recruiters look for. Add specific metrics and missing keywords to increase your ATS compatibility.`
  };
}

function getMockSkillGap(currentSkills, targetRole) {
  const current = currentSkills ? currentSkills.toLowerCase() : '';
  const isFullStack = targetRole.toLowerCase().includes('stack') || targetRole.toLowerCase().includes('web') || targetRole.toLowerCase().includes('developer');
  
  let matching = [];
  let missing = [];
  
  if (current.includes('react')) matching.push('React.js');
  if (current.includes('html') || current.includes('css')) matching.push('HTML5/CSS3');
  if (current.includes('js') || current.includes('javascript')) matching.push('JavaScript (ES6+)');
  if (current.includes('sql') || current.includes('database')) matching.push('SQL Databases');
  if (current.includes('python')) matching.push('Python programming');

  if (isFullStack) {
    if (!current.includes('node')) missing.push('Node.js runtime');
    if (!current.includes('express')) missing.push('Express.js framework');
    if (!current.includes('mongodb') && !current.includes('nosql')) missing.push('MongoDB (NoSQL)');
    if (!current.includes('test') && !current.includes('jest')) missing.push('Unit testing & integration testing');
    missing.push('Deployment workflows (Docker, CI/CD)');
  } else {
    missing.push('System Design fundamentals');
    missing.push('Algorithms and Data Structures');
    missing.push('Cloud computing (AWS/GCP basics)');
  }

  if (matching.length === 0) matching.push('Technical core concepts');

  const matchPercentage = Math.round((matching.length / (matching.length + missing.length || 1)) * 100);

  const recommendedResources = missing.map(skill => {
    let title = `${skill} Crash Course`;
    let url = 'https://developer.mozilla.org';
    if (skill.includes('Node')) {
      title = 'Node.js Official Documentation Guide';
      url = 'https://nodejs.org/en/docs';
    } else if (skill.includes('Express')) {
      title = 'Express.js Getting Started Guide';
      url = 'https://expressjs.com';
    } else if (skill.includes('MongoDB')) {
      title = 'MongoDB University Free Developer Path';
      url = 'https://learn.mongodb.com';
    } else if (skill.includes('testing')) {
      title = 'Testing JavaScript applications';
      url = 'https://jestjs.io';
    }
    
    return {
      skillName: skill,
      resourceType: 'Tutorial / Docs',
      title: title,
      url: url
    };
  });

  return {
    matchPercentage: Math.max(matchPercentage, 35),
    matchingSkills: matching,
    missingSkills: missing,
    analysisSummary: `For the "${targetRole}" position, your skill set is currently a ${Math.max(matchPercentage, 35)}% match. Focusing on backend development, databases, and testing environments will make you a highly competitive candidate.`,
    recommendedResources: recommendedResources
  };
}

function getMockRoadmap(role, missingSkills) {
  const skills = missingSkills.length > 0 ? missingSkills : ['Backend framework', 'Data structures', 'Git/GitHub workflows'];
  
  return {
    role: role,
    weeks: [
      {
        weekNumber: 1,
        title: `Core Fundamentals: ${skills[0]}`,
        topics: [`Syntax and usage`, `Event management / architecture`, `Basic server setups`],
        tasks: [`Implement 3 simple projects using ${skills[0]}`, `Commit and push codebase to a GitHub repository`],
        resource: `MDN Developer Guides / Official Docs`
      },
      {
        weekNumber: 2,
        title: `Intermediate Mastery: ${skills[1] || 'REST APIs'}`,
        topics: [`Data flow & routing`, `Database integrations`, `Authentication concepts`],
        tasks: [`Connect backend APIs with a relational database`, `Write custom authentication middleware using JWT`],
        resource: `GeeksforGeeks & YouTube playlists`
      },
      {
        weekNumber: 3,
        title: `Scaling & Automation: ${skills[2] || 'Testing Frameworks'}`,
        topics: [`Testing scripts`, `Deployment systems`, `Performance optimization`],
        tasks: [`Write test scripts evaluating standard functions`, `Containerize application using Docker`],
        resource: `FreeCodeCamp Technical Articles`
      },
      {
        weekNumber: 4,
        title: `Capstone & Portfolio Construction`,
        topics: [`Integration of components`, `Production bundle build`, `Deploying on cloud platforms`],
        tasks: [`Deploy the final app on Railway, Render or Vercel`, `Update portfolio README.md with live application link`],
        resource: `Tech Blog Tutorials & DevOps Documentation`
      }
    ]
  };
}

function getMockCareers(skills) {
  const isPython = skills.toLowerCase().includes('python');
  const isFrontend = skills.toLowerCase().includes('react') || skills.toLowerCase().includes('css');
  
  return {
    recommendations: [
      {
        role: isFrontend ? "Frontend Engineer" : "Software Engineer (Full Stack)",
        fitScore: isFrontend ? 92 : 80,
        why: "Your profile demonstrates good command of front-end layouts and Javascript component structures.",
        marketDemand: "High",
        salaryProjection: "$85,000 - $115,000"
      },
      {
        role: isPython ? "Data Analyst & AI Engineer" : "Backend Developer",
        fitScore: isPython ? 88 : 75,
        why: "Strong fundamentals in logic systems and databases allow you to adapt quickly to backend service layers.",
        marketDemand: "High",
        salaryProjection: "$90,000 - $125,000"
      },
      {
        role: "DevOps & Cloud Systems Engineer",
        fitScore: 68,
        why: "Good database and script foundations fit the automation processes in systems operations.",
        marketDemand: "Growing",
        salaryProjection: "$95,000 - $130,000"
      }
    ]
  };
}

function getMockMentorReply(question, name) {
  const q = question.toLowerCase();
  
  if (q.includes('resume') || q.includes('cv')) {
    return {
      answer: `Hi ${name}! When developing resumes for technical positions, remember: recruiters scan them for under 6 seconds. Keep sections logical: Technical Skills (grouped by category), Projects (with GitHub links), Work Experience, and Education. Always use action verbs and quantify outcomes (e.g. 'Reduced loading time by 20%').`,
      actionItems: [
        "Include quantifiable metrics for at least two projects",
        "Add direct GitHub links for every software build listed",
        "Ensure technical skills are grouped at the top of the resume layout"
      ]
    };
  }
  
  if (q.includes('interview') || q.includes('mock')) {
    return {
      answer: `Preparing for coding interviews requires a balanced approach. Focus on Data Structures & Algorithms, System Design basics, and behavioral questions. Try mock interviews to get used to vocalizing your thought process as you code — this is what recruiters evaluate most.`,
      actionItems: [
        "Select a mock interview role and answer questions under pressure",
        "Practice standard behavioral answers using the STAR method",
        "Write pseudocode solutions for common structures (e.g. hash maps, binary trees)"
      ]
    };
  }

  return {
    answer: `Great question, ${name}! To maximize your placement chances, work on building a consistent GitHub activity graph, deploy your applications live, write clean documentation, and learn to confidently articulate your design decisions. Let me know what specific role or topic you want to tackle next!`,
    actionItems: [
      "Review your skill gaps and generate a 4-week roadmap",
      "Deploy your placement project online and link it to your profile",
      "Run an ATS audit on your resume to spot keyword gaps"
    ]
  };
}

function getMockInterviewQuestions(role) {
  return {
    role: role,
    questions: [
      {
        id: 1,
        question: `What are the core technical requirements and characteristics of a "${role}" role?`
      },
      {
        id: 2,
        question: "Explain the concept of asynchronous operations in JavaScript (promises, async/await). How does it help build fast web systems?"
      },
      {
        id: 3,
        question: "How do you handle authentication and session state securely in web applications?"
      },
      {
        id: 4,
        question: "What is database indexing and how does it improve query speed? Are there downsides to indexing too many columns?"
      },
      {
        id: 5,
        question: "Describe your debug strategy when an application server throws a 500 Internal Server Error in production."
      }
    ]
  };
}

function getMockEvaluation(question, answer) {
  const wordCount = answer.trim().split(/\s+/).length;
  const score = wordCount < 5 ? 2 : wordCount < 15 ? 5 : wordCount < 30 ? 7 : 9;
  
  return {
    score: score,
    strengths: "Provided a responsive answer showing familiarity with the technical domain.",
    gaps: wordCount < 20 ? "Answer is a bit brief. Try providing concrete architectural examples." : "Could benefit from listing actual protocols, tools, or algorithms used.",
    improvementTips: "Describe exact code mechanics or command tools you would use in a real project environment.",
    idealAnswer: "A comprehensive answer should cover the core definitions, specify the tools involved, highlight safety and efficiency tradeoffs, and explain how to troubleshoot or scale the concept in production systems."
  };
}
