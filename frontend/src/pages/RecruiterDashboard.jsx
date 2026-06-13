import { useState, useEffect } from 'react';
import axios from 'axios';

const RecruiterDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [jobForm, setJobForm] = useState({
    title: '',
    skills_required: '',
    qualification: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  
  // State to manage viewing applicants for a specific job
  const [viewingJob, setViewingJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [activeTab, setActiveTab] = useState('applicants');

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem('token');
      // Role is recruiter, API will only return jobs posted by this recruiter
      const res = await axios.get('http://localhost:3000/api/jobs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJobs(res.data);
    } catch (err) {
      console.error('Error fetching jobs', err);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleJobChange = (e) => {
    setJobForm({ ...jobForm, [e.target.name]: e.target.value });
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/api/jobs', jobForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ text: 'Job posted successfully!', type: 'success' });
      setJobForm({ title: '', skills_required: '', qualification: '' });
      fetchJobs(); // refresh list
    } catch (err) {
      setMessage({ text: 'Failed to post job. Make sure all fields are filled.', type: 'error' });
    }
  };

  const loadApplicants = async (jobId, jobTitle) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:3000/api/apply/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApplicants(res.data);
      
      const recRes = await axios.get(`http://localhost:3000/api/apply/${jobId}/recommendations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecommended(recRes.data);
      
      setActiveTab('applicants');
      setViewingJob(jobTitle);
    } catch (err) {
      console.error(err);
      alert('Failed to load applicants or recommendations');
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>Recruiter Dashboard</h2>
      
      {message.text && (
        <div className={message.type === 'error' ? 'error-message' : 'success-message'}>
          {message.text}
        </div>
      )}

      {viewingJob ? (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>Candidates for: {viewingJob}</h3>
            <button className="btn btn-outline" onClick={() => setViewingJob(null)}>Close</button>
          </div>
          
          <div className="auth-tabs" style={{ marginBottom: '1.5rem', display: 'flex', borderBottom: '1px solid #ccc' }}>
            <div 
              className={`auth-tab ${activeTab === 'applicants' ? 'active' : ''}`} 
              onClick={() => setActiveTab('applicants')}
              style={{ padding: '1rem', cursor: 'pointer', borderBottom: activeTab === 'applicants' ? '2px solid var(--primary-color)' : 'none' }}
            >
              Applied Candidates ({applicants.length})
            </div>
            <div 
              className={`auth-tab ${activeTab === 'recommended' ? 'active' : ''}`} 
              onClick={() => setActiveTab('recommended')}
              style={{ padding: '1rem', cursor: 'pointer', borderBottom: activeTab === 'recommended' ? '2px solid var(--primary-color)' : 'none' }}
            >
              Capable Students ({recommended.length})
            </div>
          </div>
          
          {activeTab === 'applicants' && (
            applicants.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No applicants yet for this job.</p>
            ) : (
              <div>
                {applicants.map(app => (
                  <div key={app.id} className="applicant-card">
                    <div>
                      <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-color)' }}>{app.name}</h4>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{app.email}</p>
                      <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                        <strong>Skills:</strong> {app.skills}
                      </p>
                      <p style={{ fontSize: '0.9rem' }}>
                        <strong>Education:</strong> {app.education}
                      </p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div className="badge score-badge">AI Score: {app.score}/100</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                        Applied: {new Date(app.applied_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'recommended' && (
            recommended.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No recommended students found based on skills.</p>
            ) : (
              <div>
                {recommended.map(student => (
                  <div key={student.id} className="applicant-card" style={{ borderLeft: '4px solid #10b981' }}>
                    <div>
                      <h4 style={{ margin: '0 0 0.5rem 0', color: '#10b981' }}>{student.name} <span style={{fontSize:'0.8rem', color:'var(--text-muted)'}}>- Recommended</span></h4>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{student.email}</p>
                      <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                        <strong>Skills:</strong> {student.skills}
                      </p>
                      <p style={{ fontSize: '0.9rem' }}>
                        <strong>Education:</strong> {student.education}
                      </p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div className="badge" style={{ backgroundColor: '#10b981', color: 'white', padding: '0.4rem 0.8rem', borderRadius: '4px' }}>
                        Match: {student.matchScore}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2">
          {/* Post Job Form */}
          <div className="card">
            <h3>Post a New Job</h3>
            <form onSubmit={handleCreateJob} style={{ marginTop: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input 
                  type="text" 
                  name="title"
                  className="form-control" 
                  value={jobForm.title}
                  onChange={handleJobChange}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Required Skills (comma separated)</label>
                <input 
                  type="text" 
                  name="skills_required"
                  className="form-control" 
                  value={jobForm.skills_required}
                  onChange={handleJobChange}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Minimum Qualification</label>
                <input 
                  type="text" 
                  name="qualification"
                  className="form-control" 
                  value={jobForm.qualification}
                  onChange={handleJobChange}
                  required 
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Post Job</button>
            </form>
          </div>

          {/* Jobs List */}
          <div>
            <h3>Your Posted Jobs</h3>
            {jobs.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', marginTop: '1.5rem' }}>You haven't posted any jobs yet.</p>
            ) : (
              <div className="grid" style={{ marginTop: '1.5rem' }}>
                {jobs.map(job => (
                  <div key={job.id} className="card job-card">
                    <h4>{job.title}</h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.5rem 0' }}>
                      Posted on: {new Date(job.created_at).toLocaleDateString()}
                    </p>
                    <button 
                      className="btn btn-outline" 
                      style={{ marginTop: '1rem', padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                      onClick={() => loadApplicants(job.id, job.title)}
                    >
                      View Applicants
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
