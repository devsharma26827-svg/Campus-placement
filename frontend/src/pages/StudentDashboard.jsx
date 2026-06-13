import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    skills: '',
    education: '',
    resume_text: ''
  });
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');

  const fetchProfile = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/student/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data;
      setProfile({
        name: data.name || '',
        email: data.email || '',
        skills: data.skills || '',
        education: data.education || '',
        resume_text: data.resume_text || ''
      });
      setLoading(false);
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Failed to load profile', type: 'error' });
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/student/applications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApplications(res.data);
    } catch (err) {
      console.error('Failed to load applications', err);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchApplications();
  }, []);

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
    } catch (err) {
      setMessage({ text: 'Failed to update profile', type: 'error' });
    }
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

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
      Loading your profile...
    </div>
  );

  const profileComplete = profile.resume_text && profile.skills && profile.education;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.25rem' }}>
            👋 Hello, {profile.name || 'Student'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{profile.email}</p>
        </div>
        <Link to="/jobs" className="btn btn-primary" style={{ fontSize: '0.9rem', padding: '0.6rem 1.2rem' }}>
          🔍 Browse Jobs
        </Link>
      </div>

      {/* Profile Completion Banner */}
      {!profileComplete && (
        <div className="error-message" style={{ marginBottom: '1.5rem' }}>
          ⚠️ Your profile is incomplete. Fill in your <strong>skills</strong>, <strong>education</strong>, and <strong>resume</strong> so recruiters and our AI can find and evaluate you properly.
        </div>
      )}

      {/* Tabs */}
      <div className="auth-tabs" style={{ marginBottom: '2rem' }}>
        <div
          className={`auth-tab ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          My Profile
        </div>
        <div
          className={`auth-tab ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          My Applications ({applications.length})
        </div>
      </div>

      {message.text && (
        <div className={message.type === 'error' ? 'error-message' : 'success-message'}>
          {message.text}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card">
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={profile.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address (Read Only)</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={profile.email}
                readOnly
                style={{ opacity: 0.7, cursor: 'not-allowed' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Skills <span style={{ color: 'var(--danger-color)' }}>*</span> (comma separated)</label>
              <input
                type="text"
                name="skills"
                className="form-control"
                value={profile.skills}
                onChange={handleChange}
                placeholder="e.g. React, Node.js, Python, SQL"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Education Details <span style={{ color: 'var(--danger-color)' }}>*</span></label>
              <input
                type="text"
                name="education"
                className="form-control"
                value={profile.education}
                onChange={handleChange}
                placeholder="e.g. B.Tech Computer Science, 2024"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Resume Text <span style={{ color: 'var(--danger-color)' }}>*</span>
              </label>
              <textarea
                name="resume_text"
                className="form-control"
                value={profile.resume_text}
                onChange={handleChange}
                rows="7"
                placeholder="Paste your full resume content here. Include work experience, projects, achievements..."
              ></textarea>
              <small style={{ color: 'var(--text-muted)', marginTop: '0.5rem', display: 'block' }}>
                🤖 Our Gemini AI uses this to calculate your match score when you apply for jobs.
              </small>
            </div>

            <button type="submit" className="btn btn-primary" style={{ minWidth: '150px' }}>
              Save Profile
            </button>
          </form>
        </div>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <div>
          {applications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>You haven't applied to any jobs yet.</p>
              <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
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
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                        🏢 {app.recruiter_email}
                      </p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Applied on: {new Date(app.applied_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                    <div style={{ textAlign: 'center', flexShrink: 0, marginLeft: '1rem' }}>
                      <div style={{
                        width: '70px',
                        height: '70px',
                        borderRadius: '50%',
                        border: `3px solid ${scoreColor}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: `${scoreColor}15`
                      }}>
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
    </div>
  );
};

export default StudentDashboard;
