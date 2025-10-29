// ============================================
// src/App.jsx - COMPLETE APPLICATION
// ============================================
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/common/Layout';

// Auth Pages
import AdminLogin from './pages/Auth/AdminLogin';
import StudentLogin from './pages/Auth/StudentLogin';

// Admin Pages
import Dashboard from './pages/Dashboard';
import CentersList from './pages/Centers/CentersList';
import HostelsList from './pages/Hostels/HostelsList';
import MessList from './pages/Mess/MessList';
import StudentsList from './pages/Students/StudentsList';
import TransactionsList from './pages/Transaction/TransactionList';
import UsersList from './pages/Users/UsersList';

// Student Pages
import StudentDashboard from './pages/Students/StudentDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        <Routes>
          {/* Public Routes - Redirect to login if not authenticated */}
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/student-login" element={<StudentLogin />} />
          
          {/* Admin Protected Routes */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute allowedUserTypes={['admin']}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="centers" element={<CentersList />} />
            <Route path="hostels" element={<HostelsList />} />
            <Route path="mess" element={<MessList />} />
            <Route path="students" element={<StudentsList />} />
            <Route path="transactions" element={<TransactionsList />} />
            <Route path="users" element={<UsersList />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>

          {/* Student Protected Routes */}
          <Route 
            path="/student-dashboard" 
            element={
              <ProtectedRoute allowedUserTypes={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Default redirect - send unauthenticated users to admin login */}
          <Route path="*" element={<Navigate to="/admin-login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;