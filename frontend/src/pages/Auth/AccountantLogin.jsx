import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calculator, Mail, Lock, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api';

const AccountantLogin = () => {
  const navigate = useNavigate();
  const { login, getDefaultRouteForRole } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const { data } = await authAPI.adminLogin(formData);
      const payload = data?.data;
      if (!payload?.token || !payload?.user) throw new Error('Invalid response');
      if (payload.user.role !== 'ACCOUNTANT') { toast.error('This portal is only for accountants.'); return; }
      login(payload.token, payload.user, 'admin');
      navigate(getDefaultRouteForRole(payload.user.role), { replace: true });
      toast.success('Welcome back!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#f0f2f5' }}>
      <div className="hidden lg:flex w-[420px] flex-col justify-between p-10" style={{ background: '#1c2b4a' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
            <Calculator className="w-6 h-6 text-white" />
          </div>
          <span className="text-white text-xl font-bold">Raisina ERP</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold text-white mb-4 leading-snug">Finance & Accounts <span className="text-emerald-400">Portal</span></h2>
          <p className="text-[#a8b8d8]">Access financial dashboards, transaction logs, and monthly reports in real time.</p>
        </div>
        <p className="text-[#a8b8d8] text-sm">© 2025 Raisina Study Center</p>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Accountant Sign In</h1>
            <p className="text-gray-500 text-sm mt-1">Access your financial dashboard</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="input-label">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className="input pl-10" placeholder="accountant@example.com" required />
                </div>
              </div>
              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="password" name="password" value={formData.password} onChange={handleChange} className="input pl-10" placeholder="••••••••" required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 text-base !bg-emerald-600 hover:!bg-emerald-700">
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
            <div className="mt-6 pt-5 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-500 mb-3 font-medium uppercase tracking-wide">Other Portals</p>
              <div className="grid grid-cols-3 gap-2">
                <Link to="/admin-login" className="py-2 px-3 rounded-md bg-gray-50 text-gray-600 hover:bg-blue-50 hover:text-[#1a6fdf] transition-colors font-medium text-xs">Admin</Link>
                <Link to="/center-login" className="py-2 px-3 rounded-md bg-gray-50 text-gray-600 hover:bg-blue-50 hover:text-[#1a6fdf] transition-colors font-medium text-xs">Center</Link>
                <Link to="/student-login" className="py-2 px-3 rounded-md bg-gray-50 text-gray-600 hover:bg-blue-50 hover:text-[#1a6fdf] transition-colors font-medium text-xs">Student</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AccountantLogin;
