import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Hotel,
  UtensilsCrossed,
  Users,
  User,
  Menu,
  ChevronLeft,
  Settings,
  ClipboardList,
  Shield,
  Wallet,
  ReceiptText,
  GraduationCap,
  Book,
  Award,
  CreditCard,
  Utensils,
  History
} from 'lucide-react';

const defaultMenuItems = [
  { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
  { path: '/centers', name: 'Centers', icon: Building2 },
  { path: '/students', name: 'Students', icon: Users },
  { divider: true, label: 'Facilities' },
  { path: '/hostels', name: 'Hostel Rooms', icon: Hotel },
  { path: '/mess', name: 'Mess', icon: Utensils },
  { path: '/library', name: 'Library', icon: Book },
  { divider: true, label: 'Accounts' },
  { path: '/fees', name: 'Fee Management', icon: CreditCard },
  { path: '/finance', name: 'Finance', icon: Wallet },
  { path: '/expenses', name: 'Expenses', icon: ReceiptText },
  { divider: true, label: 'Administration' },
  { path: '/history', name: 'Student History', icon: History },
  { path: '/scholarships', name: 'Scholarship', icon: Award },
];

const Sidebar = ({
  isOpen,
  setIsOpen,
  menuItems = defaultMenuItems,
  title = 'Raisina ERP',
  showSettings = true
}) => {
  return (
    <aside
      style={{ background: '#1c2b4a' }}
      className={`${isOpen ? 'w-60' : 'w-16'} flex-shrink-0 flex flex-col h-full transition-all duration-300 z-30`}
    >
      {/* Logo Area */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-white/10">
        {isOpen && (
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 bg-[#1a6fdf] rounded-lg flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-base truncate">{title}</span>
          </div>
        )}
        {!isOpen && (
          <div className="w-8 h-8 bg-[#1a6fdf] rounded-lg flex items-center justify-center mx-auto">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
        )}
        {isOpen && (
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Collapse toggle when closed */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="mt-3 mx-auto p-2 rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-all"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto overflow-x-hidden space-y-0.5">
        {menuItems.map((item, idx) => {
          if (item.divider) {
            return isOpen ? (
              <div key={idx} className="px-3 pt-5 pb-1">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">
                  {item.label}
                </p>
              </div>
            ) : <div key={idx} className="my-2 border-t border-white/10" />;
          }

          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={!isOpen ? item.name : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-[#1a6fdf] text-white'
                    : 'text-[#a8b8d8] hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {isOpen && <span className="truncate">{item.name}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Settings Footer */}
      {showSettings && (
        <div className="border-t border-white/10 p-2">
          <button className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-[#a8b8d8] hover:bg-white/10 hover:text-white transition-all w-full">
            <Settings className="w-5 h-5 flex-shrink-0" />
            {isOpen && <span>Settings</span>}
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;