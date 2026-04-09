import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  if (role && Array.isArray(role) && !role.includes(user.role)) {
    const redirect = user.role === 'admin' ? '/admin' : user.role === 'counsellor' ? '/counsellor' : '/student';
    return <Navigate to={redirect} replace />;
  }
  if (role && typeof role === 'string' && user.role !== role) {
    const redirect = user.role === 'admin' ? '/admin' : user.role === 'counsellor' ? '/counsellor' : '/student';
    return <Navigate to={redirect} replace />;
  }

  return children;
};

export default PrivateRoute;
