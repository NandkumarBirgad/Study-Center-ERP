import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Building2,
  Hotel,
  UtensilsCrossed,
  Users,
  DollarSign,
  User,
  Menu,
  X,
  Settings,
  ClipboardList,
  Shield
} from 'lucide-react';

const defaultMenuItems = [
  { path: '/dashboard', name: 'Dashboard', icon: Home },
  { path: '/centers', name: 'Centers', icon: Building2 },
  { path: '/hostels', name: 'Hostels', icon: Hotel },
  { path: '/mess', name: 'Mess', icon: UtensilsCrossed },
  { path: '/students', name: 'Students', icon: Users },
  { path: '/transactions', name: 'Transactions', icon: DollarSign },
  { path: '/users', name: 'Users', icon: User },
  { path: '/exams', name: 'Exams', icon: ClipboardList },
  { path: '/audit-logs', name: 'Audit Logs', icon: Shield },
];

const Sidebar = ({
  isOpen,
  setIsOpen,
  menuItems = defaultMenuItems,
  title = 'HMS',
  showSettings = true
}) => {

  return (
    <div
      className={`${
        isOpen ? 'w-64' : 'w-20'
      } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {isOpen && (
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {title}
            </h1>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {isOpen && <span className="font-medium">{item.name}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      {showSettings && (
        <div className="p-4 border-t border-gray-200">
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <Settings className="w-5 h-5 flex-shrink-0" />
            {isOpen && <span className="font-medium">Settings</span>}
          </button>
        </div>
      )}
    </div>
  );
};

export default Sidebar;