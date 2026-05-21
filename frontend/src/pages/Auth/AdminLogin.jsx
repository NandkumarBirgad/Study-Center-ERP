import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Shield, GraduationCap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api';
import toast from 'react-hot-toast';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login, getDefaultRouteForRole } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const { data } = await authAPI.adminLogin(formData);
      const payload = data?.data;
      if (!payload?.token || !payload?.user) throw new Error('Invalid login response');
      if (payload.user.role !== 'ADMIN') { toast.error('Please use the appropriate portal for your role.'); return; }
      login(payload.token, payload.user, 'admin');
      navigate(getDefaultRouteForRole(payload.user.role), { replace: true });
      toast.success('Welcome back!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#f0f2f5' }}>
      {/* Left Panel */}
      <div className="hidden lg:flex w-[420px] flex-col justify-between p-10" style={{ background: '#1c2b4a' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#1a6fdf] rounded-lg flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <span className="text-white text-xl font-bold">Raisina ERP</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold text-white mb-4 leading-snug">
            Manage your institution <span className="text-[#1a6fdf]">smarter.</span>
          </h2>
          <p className="text-[#a8b8d8] text-base leading-relaxed">
            A unified platform for admissions, hostels, mess, finance, and more — built for Raisina Study Center.
          </p>
          <div className="mt-8 space-y-4">
            {[
              { icon: '🏫', text: 'Multi-center management' },
              { icon: '💰', text: 'Finance & Expense tracking' },
              { icon: '📚', text: 'Scholarship & Exams module' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3 text-[#a8b8d8]">
                <span className="text-xl">{f.icon}</span>
                <span className="text-sm">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-[#a8b8d8] text-sm">© 2025 Raisina Study Center. All rights reserved.</p>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="flex lg:hidden items-center gap-3 mb-6">
              <div className="w-9 h-9 bg-[#1a6fdf] rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-gray-900 text-lg font-bold">Raisina ERP</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Sign In</h1>
            <p className="text-gray-500 text-sm mt-1">Enter your credentials to access the admin portal</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="input-label">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email" name="email" value={formData.email} onChange={handleChange}
                    className="input pl-10" placeholder="admin@example.com" required
                  />
                </div>
              </div>
              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="password" name="password" value={formData.password} onChange={handleChange}
                    className="input pl-10" placeholder="••••••••" required
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 text-base">
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
            <div className="mt-5 pt-5 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500">
                Are you a Center Admin?{' '}
                <a href="/center-login" className="text-[#1a6fdf] font-medium hover:underline">Center Admin Login →</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;