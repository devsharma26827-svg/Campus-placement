import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const StudentProfile = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    skills: '',
    education: '',
    resume_text: ''
  });
  const [applications, setApplications] = useState([]);
  const [activeSection, setActiveSection] = useState('profile');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  // ATS Resume Audit State
  const [atsResult, setAtsResult] = useState(null);
  const [atsLoading, setAtsLoading] = useState(false);

  // Skill Gap & Roadmap State
  const [targetRole, setTargetRole] = useState('');
  const [gapResult, setGapResult] = useState(null);
  const [roadmapResult, setRoadmapResult] = useState(null);
  const [gapLoading, setGapLoading] = useState(false);

  // Mock Interview State
  const [interviewRole, setInterviewRole] = useState('');
  const [interviewQuestions, setInterviewQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [interviewEvaluations, setInterviewEvaluations] = useState([]);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [evalLoading, setEvalLoading] = useState(false);
  const [interviewFinished, setInterviewFinished] = useState(false);

  // AI Mentor Chat State
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'ai', text: 'Hi! I am your AI Career Mentor. Ask me anything about placements, interview prep, resume design, or career recommendations!' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // ATS API Call
  const handleRunAtsAudit = async () => {
    if (!profile.resume_text) {
      setMessage({ text: '⚠️ Please paste your resume text in the "Resume" tab first!', type: 'error' });
      return;
    }
    setAtsLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await axios.post('http://localhost:3000/api/ai/resume-analyzer', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAtsResult(res.data);
    } catch (err) {
      console.error(err);
      setMessage({ text: '❌ Failed to run ATS Audit.', type: 'error' });
    } finally {
      setAtsLoading(false);
    }
  };

  // Skill Gap & Roadmap API Call
  const handleAnalyzeSkillGap = async (e) => {
    e.preventDefault();
    if (!targetRole.trim()) return;
    setGapLoading(true);
    setGapResult(null);
    setRoadmapResult(null);
    setMessage({ text: '', type: '' });
    try {
      const gapRes = await axios.post('http://localhost:3000/api/ai/skill-gap', { targetRole }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGapResult(gapRes.data);

      // Fetch roadmap for the missing skills
      const roadmapRes = await axios.post('http://localhost:3000/api/ai/roadmap', {
        targetRole,
        missingSkills: gapRes.data.missingSkills
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRoadmapResult(roadmapRes.data);
    } catch (err) {
      console.error(err);
      setMessage({ text: '❌ Failed to analyze skill gap or generate roadmap.', type: 'error' });
    } finally {
      setGapLoading(false);
    }
  };

  // Start Mock Interview
  const handleStartMockInterview = async (e) => {
    e.preventDefault();
    if (!interviewRole.trim()) return;
    setInterviewLoading(true);
    setInterviewFinished(false);
    setCurrentQuestionIndex(0);
    setInterviewEvaluations([]);
    setUserAnswer('');
    setMessage({ text: '', type: '' });
    try {
      const res = await axios.post('http://localhost:3000/api/ai/interview/start', { role: interviewRole }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInterviewQuestions(res.data.questions);
    } catch (err) {
      console.error(err);
      setMessage({ text: '❌ Failed to start mock interview.', type: 'error' });
    } finally {
      setInterviewLoading(false);
    }
  };

  // Submit Answer for Grading
  const handleSubmitInterviewAnswer = async () => {
    if (!userAnswer.trim()) return;
    setEvalLoading(true);
    try {
      const currentQuestionObj = interviewQuestions[currentQuestionIndex];
      const res = await axios.post('http://localhost:3000/api/ai/interview/evaluate', {
        role: interviewRole,
        question: currentQuestionObj.question,
        answer: userAnswer
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const newEval = {
        question: currentQuestionObj.question,
        answer: userAnswer,
        score: res.data.score,
        strengths: res.data.strengths,
        gaps: res.data.gaps,
        improvementTips: res.data.improvementTips,
        idealAnswer: res.data.idealAnswer
      };
      
      setInterviewEvaluations([...interviewEvaluations, newEval]);
      setUserAnswer('');

      if (currentQuestionIndex < interviewQuestions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        setInterviewFinished(true);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to evaluate answer');
    } finally {
      setEvalLoading(false);
    }
  };

  // AI Mentor Chat send
  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatQuestion.trim()) return;
    const userMsg = { role: 'user', text: chatQuestion };
    setChatHistory(prev => [...prev, userMsg]);
    setChatQuestion('');
    setChatLoading(true);
    try {
      const res = await axios.post('http://localhost:3000/api/ai/mentor', {
        question: chatQuestion,
        history: chatHistory
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const aiReply = { 
        role: 'ai', 
        text: res.data.answer,
        actionItems: res.data.actionItems
      };
      setChatHistory(prev => [...prev, aiReply]);
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { role: 'ai', text: 'Sorry, I hit an error answering that query. Try again!' }]);
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [profileRes, appsRes] = await Promise.all([
          axios.get('http://localhost:3000/api/student/profile', { headers }),
          axios.get('http://localhost:3000/api/student/applications', { headers }),
        ]);
        const d = profileRes.data;
        setProfile({
          name: d.name || '',
          email: d.email || '',
          skills: d.skills || '',
          education: d.education || '',
          resume_text: d.resume_text || ''
        });
        setApplications(appsRes.data);
      } catch (err) {
        console.error('Error loading student profile', err);
        setMessage({ text: 'Failed to load profile.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    try {
      await axios.put('http://localhost:3000/api/student/profile', profile, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ text: '✅ Profile updated successfully!', type: 'success' });
    } catch {
      setMessage({ text: '❌ Failed to update profile.', type: 'error' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    navigate('/');
  };

  const getScoreColor = (score) => {
    if (score >= 70) return '#10b981';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreLabel = (score) => {
    if (score >= 70) return 'Strong Match';
    if (score >= 40) return 'Moderate Match';
    return 'Weak Match';
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
        <p>Loading profile...</p>
      </div>
    );
  }

  const profileComplete = profile.resume_text && profile.skills && profile.education;
  const initial = profile.name?.charAt(0)?.toUpperCase() || 'S';

  const sections = [
    { key: 'profile', label: '✏️ Edit Profile' },
    { key: 'applications', label: `📋 Applications (${applications.length})` },
    { key: 'resume', label: '📄 Resume' },
    { key: 'ats', label: '📊 ATS Resume Audit' },
    { key: 'skillgap', label: '📈 Skill Gap & Roadmap' },
    { key: 'interview', label: '🎙️ Mock Interview' },
    { key: 'mentor', label: '🤖 AI Career Mentor' },
    { key: 'account', label: '⚙️ Account' },
  ];

  return (
    <div className="profile-layout">

      {/* ── Sidebar ── */}
      <aside className="profile-sidebar">
        <div className="ps-avatar-wrap">
          {/* Avatar with completion ring */}
          <div className="ps-avatar" style={{ background: profileComplete ? 'linear-gradient(135deg, #10b98133, #10b98166)' : 'linear-gradient(135deg, #3b82f633, #3b82f666)', color: profileComplete ? '#10b981' : '#3b82f6' }}>
            {initial}
          </div>
          <h3 className="ps-name">{profile.name || 'Student'}</h3>
          <p className="ps-role-badge" style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>Student</p>
          <p className="ps-email">{profile.email}</p>

          {/* Profile completion pill */}
          <div style={{ marginTop: '0.75rem' }}>
            {profileComplete ? (
              <span style={{ fontSize: '0.78rem', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '0.3rem 0.8rem', borderRadius: '999px' }}>
                ✅ Profile Complete
              </span>
            ) : (
              <span style={{ fontSize: '0.78rem', color: '#f59e0b', background: 'rgba(245,158,11,0.1)', padding: '0.3rem 0.8rem', borderRadius: '999px' }}>
                ⚠️ Incomplete Profile
              </span>
            )}
          </div>
        </div>

        {/* Mini Stats */}
        <div className="ps-mini-stats">
          <div className="ps-mini-stat">
            <span className="ps-mini-val">{applications.length}</span>
            <span className="ps-mini-label">Applied</span>
          </div>
          <div className="ps-mini-stat">
            <span className="ps-mini-val">{applications.filter(a => a.score >= 70).length}</span>
            <span className="ps-mini-label">Strong</span>
          </div>
          <div className="ps-mini-stat">
            <span className="ps-mini-val">
              {applications.length > 0
                ? Math.round(applications.reduce((s, a) => s + (a.score || 0), 0) / applications.length)
                : '—'}
            </span>
            <span className="ps-mini-label">Avg Score</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="ps-nav">
          {sections.map(s => (
            <button
              key={s.key}
              className={`ps-nav-item ${activeSection === s.key ? 'active' : ''}`}
              onClick={() => setActiveSection(s.key)}
            >
              {s.label}
            </button>
          ))}
          <Link to="/student/home" className="ps-nav-item" style={{ display: 'block', textAlign: 'left', textDecoration: 'none' }}>
            🏠 Home
          </Link>
          <Link to="/jobs" className="ps-nav-item" style={{ display: 'block', textAlign: 'left', textDecoration: 'none' }}>
            🔍 Browse Jobs
          </Link>
          <button className="ps-nav-item logout-btn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </nav>
      </aside>

      {/* ── Main Content ── */}
      <main className="profile-main">

        {message.text && (
          <div className={message.type === 'error' ? 'error-message' : 'success-message'} style={{ marginBottom: '1.5rem' }}>
            {message.text}
          </div>
        )}

        {/* EDIT PROFILE */}
        {activeSection === 'profile' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Edit Profile</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Keep your profile updated so recruiters and our AI can find you easily.
            </p>
            <div className="card">
              <form onSubmit={handleUpdate}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" name="name" className="form-control" value={profile.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>(read-only)</span></label>
                  <input type="email" className="form-control" value={profile.email} readOnly style={{ opacity: 0.7, cursor: 'not-allowed' }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Skills <span style={{ color: 'var(--danger-color)' }}>*</span> <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>(comma separated)</span></label>
                  <input type="text" name="skills" className="form-control" value={profile.skills} onChange={handleChange} placeholder="e.g. React, Node.js, Python, SQL" />
                </div>
                <div className="form-group">
                  <label className="form-label">Education <span style={{ color: 'var(--danger-color)' }}>*</span></label>
                  <input type="text" name="education" className="form-control" value={profile.education} onChange={handleChange} placeholder="e.g. B.Tech Computer Science, 2024" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ minWidth: '150px' }}>
                  💾 Save Changes
                </button>
              </form>
            </div>
          </div>
        )}

        {/* APPLICATIONS */}
        {activeSection === 'applications' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>My Applications</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Track all your job applications and AI match scores.
            </p>
            {applications.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: '2rem', marginBottom: '1rem' }}>📭</p>
                <p style={{ marginBottom: '1.5rem' }}>You haven't applied to any jobs yet.</p>
                <Link to="/jobs" className="btn btn-primary">Browse Jobs Now</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {applications.map(app => {
                  const scoreColor = getScoreColor(app.score);
                  const scoreLabel = getScoreLabel(app.score);
                  return (
                    <div key={app.id} className="card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ color: 'var(--primary-color)', marginBottom: '0.25rem' }}>{app.job_title}</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>🏢 {app.recruiter_email}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Applied: {new Date(app.applied_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                      <div style={{ textAlign: 'center', flexShrink: 0, marginLeft: '1rem' }}>
                        <div style={{ width: '70px', height: '70px', borderRadius: '50%', border: `3px solid ${scoreColor}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: `${scoreColor}15` }}>
                          <span style={{ fontSize: '1.2rem', fontWeight: 700, color: scoreColor }}>{app.score}</span>
                          <span style={{ fontSize: '0.6rem', color: scoreColor }}>/ 100</span>
                        </div>
                        <p style={{ fontSize: '0.7rem', color: scoreColor, marginTop: '0.4rem', fontWeight: 600 }}>{scoreLabel}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* RESUME */}
        {activeSection === 'resume' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Resume</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Our <strong>Gemini AI</strong> uses this text to calculate your match score when you apply for jobs.
            </p>
            <div className="card">
              <form onSubmit={handleUpdate}>
                <div className="form-group">
                  <label className="form-label">Resume Text <span style={{ color: 'var(--danger-color)' }}>*</span></label>
                  <textarea
                    name="resume_text"
                    className="form-control"
                    value={profile.resume_text}
                    onChange={handleChange}
                    rows="14"
                    placeholder="Paste your full resume content here. Include work experience, projects, achievements, certifications..."
                  />
                  <small style={{ color: 'var(--text-muted)', marginTop: '0.5rem', display: 'block' }}>
                    🤖 The more detailed your resume, the higher your AI match score potential.
                  </small>
                </div>
                <button type="submit" className="btn btn-primary" style={{ minWidth: '150px' }}>
                  💾 Save Resume
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ATS RESUME AUDIT */}
        {activeSection === 'ats' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>ATS Resume Analyzer</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Grade your resume text against ATS parser standards and recruiter search algorithms.
            </p>

            <div className="card" style={{ marginBottom: '2rem', textAlign: 'center', padding: '2.5rem' }}>
              <p style={{ marginBottom: '1.25rem', color: 'var(--text-muted)' }}>
                🤖 Our Gemini AI model will audit your resume for style, content, keyword densities, and structure.
              </p>
              <button
                className="btn btn-primary"
                onClick={handleRunAtsAudit}
                disabled={atsLoading}
                style={{ minWidth: '200px' }}
              >
                {atsLoading ? '⏳ Evaluating Resume...' : '📊 Run ATS Audit'}
              </button>
            </div>

            {atsResult && (
              <div>
                {/* Score Panel */}
                <div className="ats-radial-wrap">
                  <div className="radial-score-circle">
                    <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{atsResult.atsScore}</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>SCORE</span>
                  </div>
                  <div>
                    <h3 style={{ margin: 0, marginBottom: '0.3rem', fontSize: '1.25rem' }}>ATS Compliance Report</h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                      {atsResult.summary}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
                  {/* Strengths */}
                  <div className="card" style={{ borderTop: '4px solid var(--success-color)' }}>
                    <h4 style={{ color: 'var(--success-color)', marginBottom: '1rem' }}>✅ Key Strengths</h4>
                    <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', lineHeight: 1.6 }}>
                      {atsResult.strengths?.map((s, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{s}</li>)}
                    </ul>
                  </div>

                  {/* Weaknesses */}
                  <div className="card" style={{ borderTop: '4px solid var(--danger-color)' }}>
                    <h4 style={{ color: 'var(--danger-color)', marginBottom: '1rem' }}>⚠️ Critical Gaps</h4>
                    <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', lineHeight: 1.6 }}>
                      {atsResult.weaknesses?.map((w, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{w}</li>)}
                    </ul>
                  </div>
                </div>

                {/* Keywords & Tips */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                  <h4 style={{ marginBottom: '1rem' }}>🔑 Missing Industry Keywords</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Adding these skills and terms will improve your search match ranking for recruitment systems:
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    {atsResult.missingKeywords?.map((kw, i) => (
                      <span key={i} className="badge" style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem', background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>
                        {kw}
                      </span>
                    ))}
                  </div>

                  <h4 style={{ marginBottom: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>📝 Recruiter Formatting Advice</h4>
                  <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', lineHeight: 1.6 }}>
                    {atsResult.formattingTips?.map((tip, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{tip}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SKILL GAP & ROADMAP */}
        {activeSection === 'skillgap' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Skill Gap & Roadmap</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Compare your profile against any target tech role and generate a personalized study program.
            </p>

            <div className="card" style={{ marginBottom: '2rem' }}>
              <form onSubmit={handleAnalyzeSkillGap}>
                <div className="form-group" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', margin: 0 }}>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Target Job Role</label>
                    <input
                      type="text"
                      className="form-control"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Full Stack Developer, DevOps Engineer, Data Scientist"
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={gapLoading} style={{ height: '45px', minWidth: '150px' }}>
                    {gapLoading ? '⏳ Analyzing...' : '📈 Analyze Gap'}
                  </button>
                </div>
              </form>
            </div>

            {gapLoading && (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <div className="loading-spinner" />
                <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Creating custom study roadmap...</p>
              </div>
            )}

            {!gapLoading && gapResult && (
              <div>
                {/* Result Overview */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <h3 style={{ margin: 0 }}>Role Compatibility</h3>
                    <span style={{ fontWeight: 800, fontSize: '1.5rem', color: gapResult.matchPercentage >= 70 ? 'var(--success-color)' : 'var(--primary-color)' }}>
                      {gapResult.matchPercentage}% Match
                    </span>
                  </div>
                  <div className="roadmap-progress-bar">
                    <div className="roadmap-progress-fill" style={{ width: `${gapResult.matchPercentage}%` }} />
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '1rem', lineHeight: 1.5 }}>
                    {gapResult.analysisSummary}
                  </p>
                </div>

                {/* Matching vs Missing */}
                <div className="grid grid-cols-2" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
                  <div className="card">
                    <h4 style={{ color: 'var(--success-color)', marginBottom: '1rem' }}>✓ Matching Skills</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {gapResult.matchingSkills?.map((skill, i) => (
                        <span key={i} className="badge" style={{ backgroundColor: 'rgba(16,185,129,0.15)', color: '#10b981' }}>{skill}</span>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <h4 style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>🗂️ Skills to Develop</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {gapResult.missingSkills?.map((skill, i) => (
                        <span key={i} className="badge" style={{ backgroundColor: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>{skill}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Roadmap & Resources */}
                {roadmapResult && (
                  <div className="card" style={{ marginBottom: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>🗺️ Personalized 4-Week Learning Roadmap</h3>
                    <div className="roadmap-timeline">
                      {roadmapResult.weeks?.map((week, index) => (
                        <div key={index} className="roadmap-week-node">
                          <div className="roadmap-week-content">
                            <h4 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>
                              Week {week.weekNumber}: {week.title}
                            </h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                              <strong>Resource:</strong> <span style={{ textDecoration: 'underline', color: 'var(--primary-color)' }}>{week.resource}</span>
                            </p>
                            <div style={{ marginBottom: '0.5rem' }}>
                              <strong style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Key Topics:</strong>
                              <ul style={{ fontSize: '0.85rem', paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
                                {week.topics?.map((topic, i) => <li key={i}>{topic}</li>)}
                              </ul>
                            </div>
                            <div>
                              <strong style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Hands-on Tasks:</strong>
                              <ul style={{ fontSize: '0.85rem', paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
                                {week.tasks?.map((task, i) => <li key={i}>💻 {task}</li>)}
                              </ul>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* MOCK INTERVIEW CONSOLE */}
        {activeSection === 'interview' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Mock Interview Simulator</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Simulate technical recruiting rounds with instant AI grading and feedback.
            </p>

            {/* Set Role */}
            {interviewQuestions.length === 0 && (
              <div className="card" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.25rem' }}>Initialize Interview Session</h3>
                <form onSubmit={handleStartMockInterview}>
                  <div className="form-group">
                    <label className="form-label">Position / Role Title</label>
                    <input
                      type="text"
                      className="form-control"
                      value={interviewRole}
                      onChange={(e) => setInterviewRole(e.target.value)}
                      placeholder="e.g. Frontend Engineer, Java Developer, QA Automation"
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={interviewLoading}>
                    {interviewLoading ? '⏳ Setting up session...' : '🎙️ Start Mock Interview'}
                  </button>
                </form>
              </div>
            )}

            {/* Interview Session Running */}
            {interviewQuestions.length > 0 && !interviewFinished && (
              <div className="interview-box">
                <div className="question-header">
                  Question {currentQuestionIndex + 1} of {interviewQuestions.length}
                </div>
                <div className="question-text">
                  {interviewQuestions[currentQuestionIndex]?.question}
                </div>

                <div className="form-group">
                  <label className="form-label">Your Answer</label>
                  <textarea
                    className="response-area"
                    rows="6"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Type your structured answer here. Be detailed..."
                    disabled={evalLoading}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    className="btn btn-outline"
                    onClick={() => {
                      if (confirm('Cancel interview? Progress will be lost.')) {
                        setInterviewQuestions([]);
                      }
                    }}
                    disabled={evalLoading}
                  >
                    Cancel Session
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleSubmitInterviewAnswer}
                    disabled={evalLoading || !userAnswer.trim()}
                    style={{ minWidth: '150px' }}
                  >
                    {evalLoading ? '⏳ Submitting...' : currentQuestionIndex === interviewQuestions.length - 1 ? 'Finish & Score' : 'Next Question ➜'}
                  </button>
                </div>
              </div>
            )}

            {/* Finished Scorecard */}
            {interviewFinished && (
              <div>
                <div className="card" style={{ textAlign: 'center', padding: '2.5rem', marginBottom: '2rem' }}>
                  <p style={{ fontSize: '3rem', margin: 0 }}>🎓</p>
                  <h3 style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>Interview Complete!</h3>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                    You have answered all 5 technical interview questions for the role: <strong>{interviewRole}</strong>.
                  </p>
                  <div style={{ display: 'inline-flex', gap: '2rem', background: '#0f172a', padding: '1rem 2rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                    <div>
                      <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary-color)' }}>
                        {Math.round(interviewEvaluations.reduce((sum, item) => sum + item.score, 0) / interviewEvaluations.length * 10)}%
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>OVERALL GRADE</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success-color)' }}>
                        {Math.round(interviewEvaluations.reduce((sum, item) => sum + item.score, 0) * 2) / 10} / 10
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>AVG SCORE</div>
                    </div>
                  </div>
                  <div style={{ marginTop: '1.5rem' }}>
                    <button className="btn btn-outline" onClick={() => setInterviewQuestions([])}>
                      🔄 Run Another Simulator
                    </button>
                  </div>
                </div>

                <h3 style={{ marginBottom: '1.25rem' }}>Detailed Answer Review</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
                  {interviewEvaluations.map((item, index) => (
                    <div key={index} className="card" style={{ borderLeft: `4px solid ${item.score >= 7 ? 'var(--success-color)' : item.score >= 4 ? '#f59e0b' : 'var(--danger-color)'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <h4 style={{ margin: 0, color: 'var(--primary-color)' }}>Question {index + 1}</h4>
                        <span style={{ padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 700, backgroundColor: 'rgba(59,130,246,0.15)' }}>
                          Score: {item.score}/10
                        </span>
                      </div>
                      
                      <p style={{ fontSize: '0.92rem', marginBottom: '0.75rem' }}><strong>Q:</strong> {item.question}</p>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem', background: '#0f172a', padding: '0.75rem', borderRadius: '6px' }}>
                        <strong>Your Answer:</strong> {item.answer}
                      </p>

                      <div className="eval-card">
                        <p style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}><strong style={{ color: 'var(--success-color)' }}>💪 Strengths:</strong> {item.strengths}</p>
                        <p style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}><strong style={{ color: '#f59e0b' }}>⚠️ Gaps:</strong> {item.gaps}</p>
                        <p style={{ fontSize: '0.85rem', marginBottom: '1rem' }}><strong style={{ color: 'var(--primary-color)' }}>💡 Improvement Tips:</strong> {item.improvementTips}</p>
                        
                        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.75rem' }}>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            <strong>Recruiter\'s Ideal Answer:</strong><br />
                            {item.idealAnswer}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI CAREER MENTOR CHAT */}
        {activeSection === 'mentor' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>AI Career Mentor</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Chat with our automated counselor for custom advice, resume queries, and placement strategy.
            </p>

            <div className="chat-container">
              {/* Messages Panel */}
              <div className="chat-messages">
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`chat-bubble ${msg.role}`}>
                    <div>{msg.text}</div>
                    
                    {/* Render Action Items if present */}
                    {msg.actionItems && msg.actionItems.length > 0 && (
                      <div style={{ marginTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.5rem' }}>
                        <strong style={{ fontSize: '0.75rem', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          🎯 Suggested Checklist:
                        </strong>
                        <ul style={{ fontSize: '0.8rem', paddingLeft: '1.2rem', marginTop: '0.25rem', color: '#cbd5e1' }}>
                          {msg.actionItems.map((item, index) => <li key={index} style={{ marginBottom: '0.2rem' }}>{item}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
                
                {chatLoading && (
                  <div className="chat-bubble ai" style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem' }}>Mentor is typing</span>
                    <span style={{ display: 'inline-flex', gap: '2px' }}>
                      <span style={{ width: '4px', height: '4px', background: '#fff', borderRadius: '50%' }} />
                      <span style={{ width: '4px', height: '4px', background: '#fff', borderRadius: '50%' }} />
                      <span style={{ width: '4px', height: '4px', background: '#fff', borderRadius: '50%' }} />
                    </span>
                  </div>
                )}
              </div>

              {/* Chat Send Form */}
              <form onSubmit={handleSendChatMessage} className="chat-input-area">
                <input
                  type="text"
                  className="chat-input"
                  value={chatQuestion}
                  onChange={(e) => setChatQuestion(e.target.value)}
                  placeholder="Ask your mentor (e.g. How do I improve my resume? How to prep for Python interview?)..."
                  disabled={chatLoading}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={chatLoading} style={{ padding: '0.5rem 1.5rem' }}>
                  Send
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ACCOUNT */}
        {activeSection === 'account' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Account Settings</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>Manage your account.</p>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '1.25rem' }}>👤 Account Information</h3>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" value={profile.name} readOnly style={{ opacity: 0.7, cursor: 'not-allowed' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-control" value={profile.email} readOnly style={{ opacity: 0.7, cursor: 'not-allowed' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <input type="text" className="form-control" value="Student" readOnly style={{ opacity: 0.7, cursor: 'not-allowed' }} />
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                ℹ️ To update email, please contact support.
              </p>
            </div>

            <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
              <h3 style={{ marginBottom: '0.75rem', color: '#ef4444' }}>🚪 Session</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Logged in as <strong>{profile.email}</strong>.
              </p>
              <button className="btn" style={{ background: '#ef4444', color: 'white' }} onClick={handleLogout}>
                Logout from this account
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default StudentProfile;
