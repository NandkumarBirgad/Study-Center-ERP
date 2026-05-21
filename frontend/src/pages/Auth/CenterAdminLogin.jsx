import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Building2, GraduationCap, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI, centerAPI } from '../../api';
import toast from 'react-hot-toast';

const CenterAdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '', centerId: '' });
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    centerAPI.getAll?.().then(r => setCenters(r.data?.data || [])).catch(() => {});
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.centerId) {
      toast.error('Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authAPI.centerAdminLogin(formData);
      const payload = data?.data;
      if (!payload?.token || !payload?.user) throw new Error('Invalid response');
      login(payload.token, { ...payload.user, centerId: formData.centerId }, 'admin');
      toast.success(`Welcome, ${payload.user.name}!`);
      navigate('/center/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f1c35 0%, #1a2f5a 100%)' }}>
      {/* Left decorative panel */}
      <div className="hidden lg:flex w-[460px] flex-col justify-between p-12 relative overflow-hidden">
        {/* Background blobs */}
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(16,185,129,0.08)' }} />
        <div style={{ position: 'absolute', bottom: '60px', left: '-60px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(16,185,129,0.05)' }} />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-none">Raisina ERP</p>
            <p className="text-emerald-400 text-xs">Center Admin Portal</p>
          </div>
        </div>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-white mb-4 leading-snug">
            Manage your <span style={{ color: '#10b981' }}>center</span> with ease.
          </h2>
          <p className="text-blue-200 text-base mb-10 opacity-80">
            A dedicated portal for center administrators to manage admissions, hostels, mess, and library — all in one place.
          </p>

          {[
            { icon: '🎓', title: 'Admission Management', desc: 'Admit students, collect fees, generate receipts' },
            { icon: '🏠', title: 'Hostel Management', desc: 'Rooms, beds, check-in/out, hostel fees' },
            { icon: '🍽️', title: 'Mess Management', desc: 'Meal tracking, monthly fees, daily reports' },
            { icon: '📚', title: 'Library Management', desc: 'Books, issue/return, fine management' },
          ].map(f => (
            <div key={f.title} className="flex items-start gap-4 mb-5">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-xl" style={{ background: 'rgba(16,185,129,0.15)' }}>
                {f.icon}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{f.title}</p>
                <p className="text-blue-300 text-xs opacity-70">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="relative z-10 text-blue-300 text-xs opacity-50">© 2025 Raisina Study Center</p>
      </div>

      {/* Right – Login Card */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-bold">Raisina ERP</p>
              <p className="text-emerald-400 text-xs">Center Admin</p>
            </div>
          </div>

          <div className="rounded-2xl p-8 shadow-2xl" style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="mb-7">
              <h1 className="text-2xl font-bold text-white">Center Admin Sign In</h1>
              <p className="text-blue-300 text-sm mt-1 opacity-70">Select your center and enter credentials</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Center Select */}
              <div>
                <label className="block text-sm font-medium text-blue-200 mb-1.5">Select Center</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#10b981' }} />
                  <select
                    name="centerId"
                    value={formData.centerId}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none appearance-none"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}
                  >
                    <option value="" style={{ background: '#1a2f5a' }}>-- Choose your center --</option>
                    {centers.map(c => (
                      <option key={c._id} value={c._id} style={{ background: '#1a2f5a' }}>{c.name}</option>
                    ))}
                    {centers.length === 0 && (
                      <option value="demo-center" style={{ background: '#1a2f5a' }}>Demo Center</option>
                    )}
                  </select>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-blue-200 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#10b981' }} />
                  <input
                    type="email" name="email" value={formData.email} onChange={handleChange}
                    placeholder="admin@center.com" required
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-blue-200 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#10b981' }} />
                  <input
                    type="password" name="password" value={formData.password} onChange={handleChange}
                    placeholder="••••••••" required
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}
                  />
                </div>
              </div>

              <button
                type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white transition-all"
                style={{ background: loading ? 'rgba(16,185,129,0.4)' : 'linear-gradient(135deg, #10b981, #059669)', cursor: loading ? 'not-allowed' : 'pointer' }}
              >
                {loading ? 'Signing in…' : <>Sign In <ChevronRight className="w-4 h-4" /></>}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <p className="text-center text-blue-300 text-xs opacity-60">
                Super Admin?{' '}
                <a href="/admin-login" className="text-emerald-400 hover:underline font-medium">Go to Admin Portal</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CenterAdminLogin;
