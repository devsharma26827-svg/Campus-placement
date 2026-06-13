import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const StudentHome = () => {
  const [profile, setProfile] = useState({ name: '', skills: '' });
  const [recentJobs, setRecentJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [profileRes, jobsRes, appsRes] = await Promise.all([
          axios.get('http://localhost:3000/api/student/profile', { headers }),
          axios.get('http://localhost:3000/api/jobs', { headers }),
          axios.get('http://localhost:3000/api/student/applications', { headers }),
        ]);
        setProfile(profileRes.data);
        // Show only most recent 4 jobs on home
        setRecentJobs(jobsRes.data.slice(0, 4));
        setApplications(appsRes.data);
      } catch (err) {
        console.error('Error loading student home', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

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

  const profileComplete = profile.resume_text && profile.skills && profile.education;

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

      {/* ── Hero Greeting ── */}
      <div className="rh-hero">
        <div>
          <p className="rh-greeting">Welcome back 👋</p>
          <h1 className="rh-title">{profile.name || 'Student'}</h1>
          <p className="rh-subtitle">Your next big opportunity is just one click away.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/jobs" className="btn btn-primary" style={{ fontSize: '0.9rem' }}>
            🔍 Browse All Jobs
          </Link>
          <Link to="/student/profile" className="btn btn-outline" style={{ fontSize: '0.9rem' }}>
            👤 My Profile
          </Link>
        </div>
      </div>

      {/* ── Profile Incomplete Warning ── */}
      {!profileComplete && (
        <div className="error-message" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>⚠️ Your profile is incomplete! Add your <strong>skills</strong>, <strong>education</strong>, and <strong>resume</strong> to get better AI scores.</span>
          <Link to="/student/profile" className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', marginLeft: '1rem', flexShrink: 0 }}>
            Complete Profile
          </Link>
        </div>
      )}

      {/* ── Stats Row ── */}
      <div className="rh-stats-row">
        <div className="rh-stat-card">
          <div className="rh-stat-icon" style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>📝</div>
          <div>
            <p className="rh-stat-value">{applications.length}</p>
            <p className="rh-stat-label">Applications Sent</p>
          </div>
        </div>
        <div className="rh-stat-card">
          <div className="rh-stat-icon" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>✅</div>
          <div>
            <p className="rh-stat-value">{applications.filter(a => a.score >= 70).length}</p>
            <p className="rh-stat-label">Strong Matches</p>
          </div>
        </div>
        <div className="rh-stat-card">
          <div className="rh-stat-icon" style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6' }}>💼</div>
          <div>
            <p className="rh-stat-value">{recentJobs.length}+</p>
            <p className="rh-stat-label">New Jobs Today</p>
          </div>
        </div>
        <div className="rh-stat-card">
          <div className="rh-stat-icon" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>⭐</div>
          <div>
            <p className="rh-stat-value">
              {applications.length > 0
                ? Math.round(applications.reduce((sum, a) => sum + (a.score || 0), 0) / applications.length)
                : '—'}
            </p>
            <p className="rh-stat-label">Avg AI Score</p>
          </div>
        </div>
      </div>

      {/* ── Two-column: Recent Jobs + Recent Applications ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2.5rem' }}>

        {/* Recent Jobs */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>🆕 Latest Jobs</h2>
            <Link to="/jobs" style={{ fontSize: '0.85rem', color: 'var(--primary-color)' }}>View All →</Link>
          </div>
          {recentJobs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <p>No jobs posted yet. Check back soon!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recentJobs.map(job => (
                <div key={job.id} className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--primary-color)' }}>
                  <h4 style={{ color: 'var(--primary-color)', marginBottom: '0.3rem' }}>{job.title}</h4>
                  {job.skills_required && (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                      🛠 {job.skills_required}
                    </p>
                  )}
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    📅 {new Date(job.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>📋 My Applications</h2>
            <Link to="/student/profile" style={{ fontSize: '0.85rem', color: 'var(--primary-color)' }}>View All →</Link>
          </div>
          {applications.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <p style={{ marginBottom: '1rem' }}>You haven't applied to any jobs yet.</p>
              <Link to="/jobs" className="btn btn-primary" style={{ fontSize: '0.85rem' }}>Find Jobs</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {applications.slice(0, 4).map(app => {
                const scoreColor = getScoreColor(app.score);
                return (
                  <div key={app.id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ color: 'var(--primary-color)', marginBottom: '0.3rem', fontSize: '0.95rem' }}>{app.job_title}</h4>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {getScoreLabel(app.score)}
                      </p>
                    </div>
                    <div style={{ textAlign: 'center', flexShrink: 0 }}>
                      <div style={{ width: '50px', height: '50px', borderRadius: '50%', border: `2px solid ${scoreColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${scoreColor}15`, flexDirection: 'column' }}>
                        <span style={{ fontSize: '1rem', fontWeight: 700, color: scoreColor }}>{app.score}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* ── Skills Showcase ── */}
      {profile.skills && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>🛠 Your Skills</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {profile.skills.split(',').map((skill, i) => (
              <span key={i} className="badge" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}>
                {skill.trim()}
              </span>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default StudentHome;
