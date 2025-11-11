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
import CenterDetail from './pages/Centers/CenterDetail';
import HostelsList from './pages/Hostels/HostelsList';
import HostelDetail from './pages/Hostels/HostelDetail';
import MessList from './pages/Mess/MessList';
import MessDetail from './pages/Mess/MessDetail';
import StudentsList from './pages/Students/StudentsList';
import StudentDetail from './pages/Students/StudentDetail';
import TransactionsList from './pages/Transaction/TransactionList';
import TransactionDetail from './pages/Transaction/TransactionDetail';
import UsersList from './pages/Users/UsersList';
import UserDetail from './pages/Users/UserDetail';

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
            <Route path="centers/:id" element={<CenterDetail />} />
            <Route path="centers" element={<CentersList />} />
            <Route path="hostels/:id" element={<HostelDetail />} />
            <Route path="hostels" element={<HostelsList />} />
            <Route path="mess/:id" element={<MessDetail />} />
            <Route path="mess" element={<MessList />} />
            <Route path="students/:id" element={<StudentDetail />} />
            <Route path="students" element={<StudentsList />} />
            <Route path="transactions/:id" element={<TransactionDetail />} />
            <Route path="transactions" element={<TransactionsList />} />
            <Route path="users/:id" element={<UserDetail />} />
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