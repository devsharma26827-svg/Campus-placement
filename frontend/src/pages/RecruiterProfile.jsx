import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const RecruiterProfile = () => {
  const [profile, setProfile] = useState({ name: '', email: '', role: '', created_at: '' });
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ total_jobs: 0, total_applicants: 0, avg_score: 0 });
  const [activeSection, setActiveSection] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    try {
      await axios.put('http://localhost:3000/api/recruiter/profile', { name: profile.name }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ text: '✅ Profile updated successfully!', type: 'success' });
    } catch (err) {
      console.error(err);
      setMessage({ text: '❌ Failed to update profile.', type: 'error' });
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [profileRes, statsRes, jobsRes] = await Promise.all([
          axios.get('http://localhost:3000/api/recruiter/profile', { headers }),
          axios.get('http://localhost:3000/api/recruiter/stats', { headers }),
          axios.get('http://localhost:3000/api/jobs', { headers }),
        ]);
        setProfile(profileRes.data);
        setStats(statsRes.data);
        setJobs(jobsRes.data);
      } catch (err) {
        console.error('Error fetching recruiter profile', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    navigate('/');
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
        <p>Loading profile...</p>
      </div>
    );
  }

  const initial = profile.name?.charAt(0)?.toUpperCase() || 'R';
  const memberSince = profile.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })
    : '—';

  const sections = [
    { key: 'overview', label: '🏠 Overview', icon: '🏠' },
    { key: 'jobs', label: '💼 My Jobs', icon: '💼' },
    { key: 'account', label: '⚙️ Account', icon: '⚙️' },
  ];

  return (
    <div className="profile-layout">

      {/* ── Sidebar ── */}
      <aside className="profile-sidebar">
        {/* Avatar */}
        <div className="ps-avatar-wrap">
          <div className="ps-avatar">{initial}</div>
          <h3 className="ps-name">{profile.name}</h3>
          <p className="ps-role-badge">Recruiter</p>
          <p className="ps-email">{profile.email}</p>
          <p className="ps-since">Member since {memberSince}</p>
        </div>

        {/* Quick Stats */}
        <div className="ps-mini-stats">
          <div className="ps-mini-stat">
            <span className="ps-mini-val">{stats.total_jobs}</span>
            <span className="ps-mini-label">Jobs Posted</span>
          </div>
          <div className="ps-mini-stat">
            <span className="ps-mini-val">{stats.total_applicants}</span>
            <span className="ps-mini-label">Applicants</span>
          </div>
          <div className="ps-mini-stat">
            <span className="ps-mini-val">{stats.avg_score || '—'}</span>
            <span className="ps-mini-label">Avg Score</span>
          </div>
        </div>

        {/* Navigation */}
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
          <Link to="/recruiter/home" className="ps-nav-item" style={{ display: 'block', textAlign: 'left', textDecoration: 'none' }}>
            🏆 Top Candidates
          </Link>
          <button className="ps-nav-item logout-btn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </nav>
      </aside>

      {/* ── Main Content ── */}
      <main className="profile-main">

        {/* OVERVIEW */}
        {activeSection === 'overview' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Profile Overview</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
              Your recruiter account at a glance.
            </p>

            <div className="grid grid-cols-2" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
              <div className="card" style={{ borderLeft: '4px solid #3b82f6' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Full Name</p>
                <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>{profile.name}</p>
              </div>
              <div className="card" style={{ borderLeft: '4px solid #8b5cf6' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Email Address</p>
                <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>{profile.email}</p>
              </div>
              <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Account Type</p>
                <p style={{ fontWeight: 600, fontSize: '1.1rem', textTransform: 'capitalize' }}>{profile.role}</p>
              </div>
              <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Member Since</p>
                <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>{memberSince}</p>
              </div>
            </div>

            {/* Quick actions */}
            <div className="card">
              <h3 style={{ marginBottom: '1.25rem' }}>⚡ Quick Actions</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <Link to="/recruiter/dashboard" className="btn btn-primary">➕ Post New Job</Link>
                <button className="btn btn-outline" onClick={() => setActiveSection('jobs')}>📋 View My Jobs</button>
                <Link to="/recruiter/home" className="btn btn-outline">🏆 Top Candidates</Link>
              </div>
            </div>
          </div>
        )}

        {/* MY JOBS */}
        {activeSection === 'jobs' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ marginBottom: '0.25rem' }}>My Posted Jobs</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{jobs.length} job(s) posted so far</p>
              </div>
              <Link to="/recruiter/dashboard" className="btn btn-primary" style={{ fontSize: '0.9rem' }}>
                ➕ Post New Job
              </Link>
            </div>

            {jobs.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: '2rem' }}>📭</p>
                <p style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>You haven't posted any jobs yet.</p>
                <Link to="/recruiter/dashboard" className="btn btn-primary">Post Your First Job</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {jobs.map(job => (
                  <div key={job.id} className="card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid var(--primary-color)' }}>
                    <div>
                      <h4 style={{ color: 'var(--primary-color)', marginBottom: '0.4rem' }}>{job.title}</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                        📅 Posted: {new Date(job.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                      {job.skills_required && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          🛠 Skills: {job.skills_required}
                        </p>
                      )}
                    </div>
                    <Link to="/recruiter/dashboard" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', whiteSpace: 'nowrap' }}>
                      View Applicants
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* ACCOUNT */}
        {activeSection === 'account' && (
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Account Settings</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>Manage your account details.</p>

            {message.text && (
              <div className={message.type === 'error' ? 'error-message' : 'success-message'} style={{ marginBottom: '1.5rem' }}>
                {message.text}
              </div>
            )}

            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>👤 Account Information</h3>
              <form onSubmit={handleUpdateProfile}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={profile.name || ''}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-control" value={profile.email} readOnly style={{ opacity: 0.7, cursor: 'not-allowed' }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <input type="text" className="form-control" value="Recruiter" readOnly style={{ opacity: 0.7, cursor: 'not-allowed', textTransform: 'capitalize' }} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ minWidth: '150px', marginTop: '0.5rem' }}>
                  💾 Save Name
                </button>
              </form>
            </div>

            <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
              <h3 style={{ marginBottom: '0.75rem', color: '#ef4444' }}>🚪 Session</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                You are currently logged in as <strong>{profile.email}</strong>.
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

export default RecruiterProfile;
