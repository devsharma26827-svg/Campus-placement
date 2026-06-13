import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const JobsList = () => {
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [applyingId, setApplyingId] = useState(null); // track which job is being applied to
  const [message, setMessage] = useState({ text: '', type: '' });
  const [studentProfile, setStudentProfile] = useState(null);

  const token = localStorage.getItem('token');

  // Fetch all jobs from API
  const fetchJobs = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/jobs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJobs(res.data);
    } catch (err) {
      console.error('Error fetching jobs', err);
    }
  };

  // Fetch student profile to check if resume is submitted
  const fetchProfile = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/student/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudentProfile(res.data);
    } catch (err) {
      console.error('Error fetching student profile', err);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchProfile();
  }, []);

  const handleApply = async (jobId) => {
    setMessage({ text: '', type: '' });

    // Warn if resume is missing
    if (!studentProfile?.resume_text) {
      setMessage({
        text: 'Please complete your profile and add a resume before applying.',
        type: 'error'
      });
      return;
    }

    setApplyingId(jobId);
    try {
      await axios.post(
        'http://localhost:3000/api/apply',
        { job_id: jobId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Mark this job as applied in local state instantly
      setAppliedJobIds(prev => new Set(prev).add(jobId));
      setMessage({ text: '🎉 Successfully applied! AI is scoring your profile...', type: 'success' });
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || 'Failed to apply. Check your profile.',
        type: 'error'
      });
    } finally {
      setApplyingId(null);
    }
  };

  const hasResume = studentProfile?.resume_text;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.25rem' }}>Available Jobs</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {jobs.length} {jobs.length === 1 ? 'opening' : 'openings'} available
          </p>
        </div>
        <Link
          to="/student/profile"
          className="btn btn-outline"
          style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
        >
          ✏️ Edit Profile
        </Link>
      </div>

      {/* Warn if no resume yet */}
      {!hasResume && studentProfile && (
        <div className="error-message" style={{ marginBottom: '1.5rem' }}>
          ⚠️ Your profile is incomplete. <Link to="/student/profile" style={{ color: 'var(--danger-color)', fontWeight: 600 }}>Add your resume</Link> before applying so our AI can score your application.
        </div>
      )}

      {message.text && (
        <div className={message.type === 'error' ? 'error-message' : 'success-message'}>
          {message.text}
        </div>
      )}

      {jobs.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', marginTop: '2rem', textAlign: 'center' }}>
          No jobs available at the moment. Check back soon!
        </p>
      ) : (
        <div className="grid grid-cols-2">
          {jobs.map(job => {
            const alreadyApplied = appliedJobIds.has(job.id);
            const isLoading = applyingId === job.id;

            return (
              <div
                key={job.id}
                className="card job-card"
                style={{ position: 'relative', opacity: alreadyApplied ? 0.85 : 1 }}
              >
                {/* Applied badge overlay */}
                {alreadyApplied && (
                  <div style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    color: '#10b981',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    border: '1px solid #10b981'
                  }}>
                    ✓ Applied
                  </div>
                )}

                <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.25rem', paddingRight: '5rem' }}>
                  {job.title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                  🏢 Posted by: {job.recruiter_email}
                </p>

                <div style={{ marginBottom: '1rem' }}>
                  <strong style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Required Skills
                  </strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                    {job.skills_required.split(',').map((skill, index) => (
                      <span key={index} className="badge">{skill.trim()}</span>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <strong style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Qualification
                  </strong>
                  <p style={{ fontSize: '0.9rem' }}>{job.qualification}</p>
                </div>

                <button
                  className={`btn ${alreadyApplied ? 'btn-outline' : 'btn-primary'}`}
                  style={{ width: '100%', cursor: alreadyApplied ? 'not-allowed' : 'pointer' }}
                  onClick={() => !alreadyApplied && !isLoading && handleApply(job.id)}
                  disabled={alreadyApplied || isLoading}
                >
                  {isLoading ? '⏳ Submitting...' : alreadyApplied ? '✓ Application Submitted' : '🚀 Apply Now'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JobsList;
