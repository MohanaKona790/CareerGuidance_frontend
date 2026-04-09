import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import PrivateRoute from './components/common/PrivateRoute';

// Public pages
import Home from './pages/auth/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import PublicCounsellors from './pages/auth/PublicCounsellors';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentSessions from './pages/student/StudentSessions';
import BrowseCounsellors from './pages/student/BrowseCounsellors';
import StudentProfile from './pages/student/StudentProfile';

// Counsellor pages
import CounsellorDashboard from './pages/counsellor/CounsellorDashboard';
import CounsellorProfile from './pages/counsellor/CounsellorProfile';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminStudents from './pages/admin/AdminStudents';
import AdminCounsellors from './pages/admin/AdminCounsellors';
import AdminSessions from './pages/admin/AdminSessions';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="page-wrapper">
          <Navbar />
          <Routes>
            {/* ===== PUBLIC ===== */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/counsellors" element={<PublicCounsellors />} />
            <Route path="/about" element={<Home />} />

            {/* ===== STUDENT ===== */}
            <Route path="/student" element={<PrivateRoute role="student"><StudentDashboard /></PrivateRoute>} />
            <Route path="/student/sessions" element={<PrivateRoute role="student"><StudentSessions /></PrivateRoute>} />
            <Route path="/student/counsellors" element={<PrivateRoute role="student"><BrowseCounsellors /></PrivateRoute>} />
            <Route path="/student/profile" element={<PrivateRoute role="student"><StudentProfile /></PrivateRoute>} />

            {/* ===== COUNSELLOR ===== */}
            <Route path="/counsellor" element={<PrivateRoute role="counsellor"><CounsellorDashboard /></PrivateRoute>} />
            <Route path="/counsellor/sessions" element={<PrivateRoute role="counsellor"><CounsellorDashboard /></PrivateRoute>} />
            <Route path="/counsellor/profile" element={<PrivateRoute role="counsellor"><CounsellorProfile /></PrivateRoute>} />

            {/* ===== ADMIN ===== */}
            <Route path="/admin" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
            <Route path="/admin/students" element={<PrivateRoute role="admin"><AdminStudents /></PrivateRoute>} />
            <Route path="/admin/counsellors" element={<PrivateRoute role="admin"><AdminCounsellors /></PrivateRoute>} />
            <Route path="/admin/sessions" element={<PrivateRoute role="admin"><AdminSessions /></PrivateRoute>} />

            {/* ===== 404 ===== */}
            <Route path="*" element={
              <div className="page-content text-center" style={{ paddingTop:'80px' }}>
                <h1 style={{ fontSize:'80px', color:'var(--gray-300)' }}>404</h1>
                <h2 className="mt-4">Page Not Found</h2>
                <p className="text-gray mt-2">The page you're looking for doesn't exist.</p>
                <a href="/" className="btn btn-primary mt-6">Go to Home</a>
              </div>
            } />
          </Routes>
          <Footer />
        </div>
        <ToastContainer
          position="top-right"
          autoClose={3500}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="light"
        />
      </Router>
    </AuthProvider>
  );
}

export default App;
