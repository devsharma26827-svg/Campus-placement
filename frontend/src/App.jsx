import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Auth from './pages/Auth';

// Student pages
import StudentHome from './pages/StudentHome';
import StudentProfile from './pages/StudentProfile';
import JobsList from './pages/JobsList';

// Recruiter pages
import RecruiterHome from './pages/RecruiterHome';
import RecruiterProfile from './pages/RecruiterProfile';
import RecruiterDashboard from './pages/RecruiterDashboard';

// Protected route wrapper
const ProtectedRoute = ({ children, allowedRole }) => {
  const currentToken = localStorage.getItem('token');
  const currentRole = localStorage.getItem('role');

  if (!currentToken) return <Navigate to="/" />;
  if (allowedRole && currentRole !== allowedRole) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <Router>
      <Navbar />
      <div className="container">
        <Routes>
          {/* ── Auth ── */}
          <Route path="/" element={<Auth />} />

          {/* ── Student Routes ── */}
          <Route
            path="/student/home"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentProfile />
              </ProtectedRoute>
            }
          />
          {/* Legacy /student/dashboard → redirect to home */}
          <Route path="/student/dashboard" element={<Navigate to="/student/home" />} />

          {/* Jobs browse page */}
          <Route
            path="/jobs"
            element={
              <ProtectedRoute allowedRole="student">
                <JobsList />
              </ProtectedRoute>
            }
          />

          {/* ── Recruiter Routes ── */}
          <Route
            path="/recruiter/home"
            element={
              <ProtectedRoute allowedRole="recruiter">
                <RecruiterHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/profile"
            element={
              <ProtectedRoute allowedRole="recruiter">
                <RecruiterProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/dashboard"
            element={
              <ProtectedRoute allowedRole="recruiter">
                <RecruiterDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
