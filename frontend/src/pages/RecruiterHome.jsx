import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const RecruiterHome = () => {
  const [topCandidates, setTopCandidates] = useState([]);
  const [stats, setStats] = useState({ total_jobs: 0, total_applicants: 0, avg_score: 0 });
  const [recruiterName, setRecruiterName] = useState('');
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };

        // Fetch profile, stats, and top candidates in parallel
        const [profileRes, statsRes, candidatesRes] = await Promise.all([
          axios.get('http://localhost:3000/api/recruiter/profile', { headers }),
          axios.get('http://localhost:3000/api/recruiter/stats', { headers }),
          axios.get('http://localhost:3000/api/recruiter/top-candidates', { headers }),
        ]);

        setRecruiterName(profileRes.data.name || 'Recruiter');
        setStats(statsRes.data);
        setTopCandidates(candidatesRes.data);
      } catch (err) {
        console.error('Error fetching recruiter home data', err);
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
    if (score >= 70) return '🔥 Top Talent';
    if (score >= 40) return '⚡ Good Fit';
    return '🔵 Moderate';
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
        <div className="loading-spinner" />
        <p style={{ marginTop: '1rem' }}>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

      {/* ───── Hero Greeting ───── */}
      <div className="rh-hero">
        <div>
          <p className="rh-greeting">Welcome back 👋</p>
          <h1 className="rh-title">{recruiterName}</h1>
          <p className="rh-subtitle">Here's what's happening on your placement portal today.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/recruiter/dashboard" className="btn btn-outline" style={{ fontSize: '0.9rem' }}>
            ➕ Post a Job
          </Link>
          <Link to="/recruiter/profile" className="btn btn-primary" style={{ fontSize: '0.9rem' }}>
            👤 My Profile
          </Link>
        </div>
      </div>

      {/* ───── Stats Row ───── */}
      <div className="rh-stats-row">
        <div className="rh-stat-card">
          <div className="rh-stat-icon" style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>💼</div>
          <div>
            <p className="rh-stat-value">{stats.total_jobs}</p>
            <p className="rh-stat-label">Jobs Posted</p>
          </div>
        </div>
        <div className="rh-stat-card">
          <div className="rh-stat-icon" style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6' }}>👥</div>
          <div>
            <p className="rh-stat-value">{stats.total_applicants}</p>
            <p className="rh-stat-label">Total Applicants</p>
          </div>
        </div>
        <div className="rh-stat-card">
          <div className="rh-stat-icon" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>🤖</div>
          <div>
            <p className="rh-stat-value">{stats.avg_score || '—'}</p>
            <p className="rh-stat-label">Avg AI Score</p>
          </div>
        </div>
        <div className="rh-stat-card">
          <Link to="/recruiter/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '1rem', width: '100%' }}>
            <div className="rh-stat-icon" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>📋</div>
            <div>
              <p className="rh-stat-value">Manage</p>
              <p className="rh-stat-label">Jobs & Applicants →</p>
            </div>
          </Link>
        </div>
      </div>

      {/* ───── Top Candidates ───── */}
      <div style={{ marginTop: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ marginBottom: '0.25rem' }}>🏆 Top Candidates</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Students with the highest average AI match scores across all your jobs
            </p>
          </div>
          <Link to="/recruiter/dashboard" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
            View All Jobs
          </Link>
        </div>

        {topCandidates.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '2rem', marginBottom: '1rem' }}>📭</p>
            <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No candidates scored yet.</p>
            <p style={{ fontSize: '0.9rem' }}>Post jobs and let students apply — AI scores will appear here.</p>
            <Link to="/recruiter/dashboard" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
              Post Your First Job
            </Link>
          </div>
        ) : (
          <div className="tc-grid">
            {topCandidates.map((candidate, index) => {
              const scoreColor = getScoreColor(candidate.avg_score);
              const scoreLabel = getScoreLabel(candidate.avg_score);
              const initial = candidate.name?.charAt(0)?.toUpperCase() || '?';
              return (
                <div key={candidate.id} className="tc-card">
                  {/* Rank Badge */}
                  {index < 3 && (
                    <div className="tc-rank">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                    </div>
                  )}

                  {/* Avatar */}
                  <div className="tc-avatar" style={{ background: `linear-gradient(135deg, ${scoreColor}33, ${scoreColor}66)`, color: scoreColor }}>
                    {initial}
                  </div>

                  {/* Info */}
                  <h3 className="tc-name">{candidate.name}</h3>
                  <p className="tc-email">{candidate.email}</p>

                  {/* Score Circle */}
                  <div className="tc-score-circle" style={{ borderColor: scoreColor, color: scoreColor, background: `${scoreColor}15` }}>
                    <span className="tc-score-num">{candidate.avg_score}</span>
                    <span className="tc-score-label">/ 100</span>
                  </div>
                  <span className="tc-badge" style={{ color: scoreColor, background: `${scoreColor}22` }}>{scoreLabel}</span>

                  {/* Skills */}
                  {candidate.skills && (
                    <div className="tc-skills">
                      {candidate.skills.split(',').slice(0, 3).map((skill, i) => (
                        <span key={i} className="badge">{skill.trim()}</span>
                      ))}
                    </div>
                  )}

                  {/* Education & Apps */}
                  <p className="tc-edu">{candidate.education}</p>
                  <p className="tc-apps">{candidate.application_count} application{candidate.application_count !== 1 ? 's' : ''}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};

export default RecruiterHome;
