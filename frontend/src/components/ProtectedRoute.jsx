import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './common/LoadSpinner';

const ProtectedRoute = ({
  children,
  allowedUserTypes = ['admin'],
  allowedRoles,
}) => {
  const { user, student, userType, loading, getDefaultRouteForRole } = useAuth();

  // Show loading spinner while checking authentication
  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  // Check if user is authenticated (either admin or student)
  const isAuthenticated = user || student;

  // If not authenticated, redirect to admin login
  if (!isAuthenticated) {
    return <Navigate to="/admin-login" replace />;
  }

  // Check if user has permission to access this route
  const hasPermission = allowedUserTypes.includes(userType);

  if (!hasPermission) {
    if (userType === 'student') {
      return <Navigate to="/student-dashboard" replace />;
    }
    if (user && user.role) {
      return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
    }
    return <Navigate to="/admin-login" replace />;
  }

  if (allowedRoles && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const userRole = user?.role;
    if (!userRole || !allowedRoles.includes(userRole)) {
      if (userRole) {
        return <Navigate to={getDefaultRouteForRole(userRole)} replace />;
      }
      return <Navigate to="/admin-login" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;