import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="container"><p>Checking your session...</p></div>;
  }

  if (!user) {
    const loginPath = allowedRoles?.includes('admin') ? '/admin/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="container">
        <div className="banner banner-danger" role="alert">
          <strong>Access Restricted:</strong> Your account does not have permission to view this page.
        </div>
      </div>
    );
  }

  return children;
}
