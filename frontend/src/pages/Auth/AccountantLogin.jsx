import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calculator, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api';

const AccountantLogin = () => {
  const navigate = useNavigate();
  const { login, getDefaultRouteForRole } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const { data } = await authAPI.adminLogin(formData);
      const payload = data?.data;

      if (!payload?.token || !payload?.user) {
        throw new Error('Invalid login response');
      }

      if (payload.user.role !== 'ACCOUNTANT') {
        toast.error('This portal is only for accountants.');
        return;
      }

      login(payload.token, payload.user, 'admin');
      const destination = getDefaultRouteForRole(payload.user.role);
      navigate(destination, { replace: true });
      toast.success('Welcome back!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-emerald-50 via-white to-slate-50">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full shadow-sm mb-4">
            <Calculator className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Accountant Portal Login</h1>
          <p className="text-gray-600">Access financial dashboards and reports securely.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-emerald-50">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  placeholder="accountant@eduportal.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center space-y-2 text-sm text-gray-600">
            <p>
              Center team member?{' '}
              <Link to="/center-login" className="text-emerald-600 hover:text-emerald-700 font-medium">
                Center Portal
              </Link>
            </p>
            <p>
              Admin access?{' '}
              <Link to="/admin-login" className="text-emerald-600 hover:text-emerald-700 font-medium">
                Admin Portal
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-emerald-200 text-sm mt-6">
          © {new Date().getFullYear()} Hostel Management System. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default AccountantLogin;

