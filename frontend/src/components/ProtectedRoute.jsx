import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './common/LoadSpinner';

const ProtectedRoute = ({ children, allowedUserTypes = ['admin'] }) => {
  const { user, student, userType, loading } = useAuth();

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

  // If user doesn't have permission, redirect to their appropriate dashboard
  if (!hasPermission) {
    if (userType === 'student') {
      return <Navigate to="/student-dashboard" replace />;
    }
    if (userType === 'admin') {
      return <Navigate to="/dashboard" replace />;
    }
    // Fallback to admin login if userType is not recognized
    return <Navigate to="/admin-login" replace />;
  }

  return children;
};

export default ProtectedRoute;