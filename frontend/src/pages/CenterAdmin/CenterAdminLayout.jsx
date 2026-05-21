import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, CreditCard, Hotel, UtensilsCrossed,
  BookOpen, ChevronLeft, Menu, GraduationCap, LogOut, Settings, Bell, BarChart3
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const menuItems = [
  { path: '/center/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { divider: true, label: 'Admission' },
  { path: '/center/admission', label: 'Admissions', icon: Users },
  { path: '/center/fees', label: 'Fee Management', icon: CreditCard },
  { divider: true, label: 'Facilities' },
  { path: '/center/hostel', label: 'Hostel', icon: Hotel },
  { path: '/center/mess', label: 'Mess', icon: UtensilsCrossed },
  { path: '/center/library', label: 'Library', icon: BookOpen },
  { divider: true, label: 'Finance' },
  { path: '/center/accounts', label: 'Accounts', icon: BarChart3 },
];

const CenterAdminLayout = () => {
  const [open, setOpen] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/center-login');
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#f0f4f8' }}>
      {/* Sidebar */}
      <aside
        style={{ background: 'linear-gradient(180deg, #064e3b 0%, #065f46 100%)' }}
        className={`${open ? 'w-60' : 'w-16'} flex-shrink-0 flex flex-col h-full transition-all duration-300 z-30`}
      >
        {/* Logo */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-white/10">
          {open && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#10b981' }}>
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div className="overflow-hidden">
                <p className="text-white font-bold text-sm truncate leading-none">Center Admin</p>
                <p className="text-emerald-300 text-xs truncate opacity-70">{user?.centerName || 'My Center'}</p>
              </div>
            </div>
          )}
          {!open && (
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto" style={{ background: '#10b981' }}>
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
          )}
          {open && (
            <button onClick={() => setOpen(false)} className="p-1.5 rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-all">
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {!open && (
          <button onClick={() => setOpen(true)} className="mt-3 mx-auto p-2 rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-all">
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 overflow-y-auto space-y-0.5">
          {menuItems.map((item, idx) => {
            if (item.divider) {
              return open
                ? <div key={idx} className="px-3 pt-5 pb-1"><p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">{item.label}</p></div>
                : <div key={idx} className="my-2 border-t border-white/10" />;
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={!open ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150 ${
                    isActive ? 'bg-emerald-500 text-white' : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {open && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Topbar */}
        <header className="h-14 flex items-center justify-between px-6 border-b bg-white shadow-sm">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-gray-700 text-sm">{user?.centerName || 'Center Admin'}</span>
            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#d1fae5', color: '#065f46' }}>Center Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors" title="Notifications">
              <Bell className="w-4 h-4 text-gray-500" />
            </button>
            <div className="flex items-center gap-2 border-l pl-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style={{ background: '#10b981' }}>
                {(user?.name || 'C').charAt(0)}
              </div>
              <div className="text-left hidden md:block">
                <p className="text-xs font-semibold text-gray-800 leading-none">{user?.name || 'Admin'}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{user?.email || 'admin@raisina.org'}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors border border-red-100 ml-2" title="Logout">
              <LogOut className="w-4 h-4" />
              <span className="text-xs font-semibold hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default CenterAdminLayout;
