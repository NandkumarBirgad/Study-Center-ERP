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
import CenterAdminLogin from './pages/Auth/CenterAdminLogin';

// Public Pages
import AdmissionForm from './pages/Public/AdmissionForm';

// Admin Pages
import Dashboard from './pages/Dashboard';
import CentersList from './pages/Centers/CentersList';
import CenterDetail from './pages/Centers/CenterDetail';
import HostelsList from './pages/Hostels/HostelsList';
import HostelDetail from './pages/Hostels/HostelDetail';
import StudentsList from './pages/Students/StudentsList';
import StudentDetail from './pages/Students/StudentDetail';
import TransactionsList from './pages/Transaction/TransactionList';
import TransactionDetail from './pages/Transaction/TransactionDetail';
import AccessSimulator from './pages/Access/AccessSimulator';
import LibraryPage from './pages/Library/LibraryPage';
import ScholarshipPage from './pages/Scholarship/ScholarshipPage';
import FeesPage from './pages/Fees/FeesPage';
import StudentHistoryPage from './pages/History/StudentHistoryPage';

// ── Center Admin Pages ───────────────────────────────────────────────────────
import CenterAdminLayout from './pages/CenterAdmin/CenterAdminLayout';
import CenterDashboard from './pages/CenterAdmin/CenterDashboard';
import CenterAdmission from './pages/CenterAdmin/CenterAdmission';
import CenterFees from './pages/CenterAdmin/CenterFees';
import CenterHostel from './pages/CenterAdmin/CenterHostel';
import CenterMess from './pages/CenterAdmin/CenterMess';
import CenterLibrary from './pages/CenterAdmin/CenterLibrary';
import CenterAccounts from './pages/CenterAdmin/CenterAccounts';

// ── Super Admin Pages ────────────────────────────────────────────────────────
import SuperAdminLayout from './pages/SuperAdmin/SuperAdminLayout';
import SuperDashboard from './pages/SuperAdmin/SuperDashboard';
import SuperCenters from './pages/SuperAdmin/SuperCenters';
import SuperAdmins from './pages/SuperAdmin/SuperAdmins';
import SuperStudents from './pages/SuperAdmin/SuperStudents';
import SuperFinance from './pages/SuperAdmin/SuperFinance';
import SuperReports from './pages/SuperAdmin/SuperReports';
import SuperNotifications from './pages/SuperAdmin/SuperNotifications';
import SuperSettings from './pages/SuperAdmin/SuperSettings';
import SuperSupport from './pages/SuperAdmin/SuperSupport';
import SuperLogs from './pages/SuperAdmin/SuperLogs';
import SuperMerit from './pages/SuperAdmin/SuperMerit';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { background: '#363636', color: '#fff' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* ── Public Routes ─────────────────────────────────────────── */}
          <Route path="/admission" element={<AdmissionForm />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/center-login" element={<CenterAdminLogin />} />

          {/* ── Super Admin Protected Routes ──────────────────────────── */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute allowedUserTypes={['admin']} allowedRoles={['ADMIN']}>
                <Layout headerVariant="admin" />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="centers/:id" element={<CenterDetail />} />
            <Route path="centers" element={<CentersList />} />
            <Route path="hostels/:id" element={<HostelDetail />} />
            <Route path="hostels" element={<HostelsList />} />
            <Route path="students/:id" element={<StudentDetail />} />
            <Route path="students" element={<StudentsList />} />
            <Route path="finance" element={<TransactionsList moduleType="FINANCE" key="finance" />} />
            <Route path="expenses" element={<TransactionsList moduleType="EXPENSE" key="expense" />} />
            <Route path="transactions/:id" element={<TransactionDetail />} />
            <Route path="access-control" element={<AccessSimulator />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="scholarships" element={<ScholarshipPage />} />
            <Route path="fees" element={<FeesPage />} />
            <Route path="history" element={<StudentHistoryPage />} />
            <Route path="mess" element={<div className="card"><h1 className="text-2xl font-bold">Mess Management</h1><p className="text-gray-500 mt-2">Mess usage logs and daily meal tracking</p></div>} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>

          {/* ── Center Admin Protected Routes ─────────────────────────── */}
          <Route
            path="/center"
            element={
              <ProtectedRoute allowedUserTypes={['admin']} allowedRoles={['CENTER_ADMIN', 'ADMIN']}>
                <CenterAdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/center/dashboard" replace />} />
            <Route path="dashboard" element={<CenterDashboard />} />
            <Route path="admission" element={<CenterAdmission />} />
            <Route path="fees" element={<CenterFees />} />
            <Route path="hostel" element={<CenterHostel />} />
            <Route path="mess" element={<CenterMess />} />
            <Route path="library" element={<CenterLibrary />} />
            <Route path="accounts" element={<CenterAccounts />} />
            <Route path="*" element={<Navigate to="/center/dashboard" replace />} />
          </Route>

          {/* ── Super Admin Protected Routes ──────────────────────────── */}
          <Route
            path="/super"
            element={
              <ProtectedRoute allowedUserTypes={['admin']} allowedRoles={['ADMIN']}>
                <SuperAdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/super/dashboard" replace />} />
            <Route path="dashboard" element={<SuperDashboard />} />
            <Route path="centers" element={<SuperCenters />} />
            <Route path="admins" element={<SuperAdmins />} />
            <Route path="students" element={<SuperStudents />} />
            <Route path="merit" element={<SuperMerit />} />
            <Route path="finance" element={<SuperFinance />} />
            <Route path="reports" element={<SuperReports />} />
            <Route path="notifications" element={<SuperNotifications />} />
            <Route path="settings" element={<SuperSettings />} />
            <Route path="support" element={<SuperSupport />} />
            <Route path="logs" element={<SuperLogs />} />
            <Route path="*" element={<Navigate to="/super/dashboard" replace />} />
          </Route>

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/admin-login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;