// ============================================
// src/pages/Student/StudentDashboard.jsx
// ============================================
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  LogOut, 
  User, 
  MapPin, 
  CreditCard, 
  Phone, 
  Mail,
  Calendar,
  Building2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const { student, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/student-login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold">
                {student?.studentName?.charAt(0)?.toUpperCase() || 'S'}
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Student Portal</h1>
                <p className="text-sm text-gray-500">Hostel Management System</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Card */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl shadow-lg p-6 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                Welcome, {student?.studentName || 'Student'}!
              </h2>
              <p className="text-blue-100">
                Here's your hostel and accommodation information
              </p>
            </div>
            <div className="hidden md:block">
              <User className="w-24 h-24 opacity-20" />
            </div>
          </div>
        </div>

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {/* Quick Info Card */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Quick Info</h3>
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase">RSC Number</p>
                <p className="text-lg font-bold text-gray-900">
                  {student?.rscNumber || 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Info Card */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Contact</h3>
              <Phone className="w-6 h-6 text-green-600" />
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase">Mobile</p>
                <p className="text-sm font-medium text-gray-900">
                  {student?.mobileNumber || 'Not provided'}
                </p>
              </div>
            </div>
          </div>

          {/* Center Info Card */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Center</h3>
              <Building2 className="w-6 h-6 text-purple-600" />
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase">Location</p>
                <p className="text-sm font-medium text-gray-900">
                  {student?.center?.centerName || 'N/A'}
                </p>
                {student?.center?.city && (
                  <p className="text-xs text-gray-500 mt-1">
                    {student.center.city}, {student.center.state}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Information Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                Personal Information
              </h3>
            </div>
            <div className="space-y-4">
              <div className="pb-3 border-b border-gray-100">
                <p className="text-sm text-gray-500 mb-1">Full Name</p>
                <p className="font-medium text-gray-900">
                  {student?.studentName || 'Not provided'}
                </p>
              </div>
              
              <div className="pb-3 border-b border-gray-100">
                <p className="text-sm text-gray-500 mb-1">RSC Number</p>
                <p className="font-medium text-gray-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-gray-400" />
                  {student?.rscNumber || 'N/A'}
                </p>
              </div>
              
              <div className="pb-3 border-b border-gray-100">
                <p className="text-sm text-gray-500 mb-1">Mobile Number</p>
                <p className="font-medium text-gray-900 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  {student?.mobileNumber || 'Not provided'}
                </p>
              </div>

              {student?.additionalDetails?.dateOfBirth && (
                <div className="pb-3 border-b border-gray-100">
                  <p className="text-sm text-gray-500 mb-1">Date of Birth</p>
                  <p className="font-medium text-gray-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {new Date(student.additionalDetails.dateOfBirth).toLocaleDateString()}
                  </p>
                </div>
              )}

              {student?.aadharNumber && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Aadhar Number</p>
                  <p className="font-medium text-gray-900">
                    {student.aadharNumber}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Center Information */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                Center Information
              </h3>
            </div>
            <div className="space-y-4">
              <div className="pb-3 border-b border-gray-100">
                <p className="text-sm text-gray-500 mb-1">Center Name</p>
                <p className="font-medium text-gray-900">
                  {student?.center?.centerName || 'Not assigned'}
                </p>
              </div>
              
              {student?.center?.city && (
                <div className="pb-3 border-b border-gray-100">
                  <p className="text-sm text-gray-500 mb-1">City</p>
                  <p className="font-medium text-gray-900">
                    {student.center.city}
                  </p>
                </div>
              )}
              
              {student?.center?.state && (
                <div className="pb-3 border-b border-gray-100">
                  <p className="text-sm text-gray-500 mb-1">State</p>
                  <p className="font-medium text-gray-900">
                    {student.center.state}
                  </p>
                </div>
              )}

              {student?.admissionDate && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Admission Date</p>
                  <p className="font-medium text-gray-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {new Date(student.admissionDate).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Addresses Section */}
        {student?.addresses && student.addresses.length > 0 && (
          <div className="mt-6 bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Addresses</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {student.addresses.map((address, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded">
                      {address.addressType}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">
                    {address.addressLine}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Help Section */}
        <div className="mt-6 bg-blue-50 rounded-xl p-6 border border-blue-100">
          <h3 className="text-lg font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Need Help?
          </h3>
          <p className="text-blue-800">
            For any queries or issues regarding your accommodation, hostel facilities, 
            or personal information, please contact your hostel administrator or center office.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-500">
            © 2025 Hostel Management System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default StudentDashboard;