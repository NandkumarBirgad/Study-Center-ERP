import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, BarChart3, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import SearchBar from './SearchBar';
import { searchAPI } from '../../api';
import toast from 'react-hot-toast';

const portalTitles = {
  admin: 'Admin Portal',
  center: 'Center Portal',
  accountant: 'Accountant Portal'
};

const Header = ({ variant = 'admin' }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef(null);

  const isAdmin = user?.role === 'ADMIN';
  const portalTitle = portalTitles[variant] || portalTitles.admin;

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  const getInitials = (email) => {
    if (!email) return 'A';
    return email.charAt(0).toUpperCase();
  };

  const handleSearch = async (query) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      toast.error('Enter at least 2 characters to search');
      return;
    }
    try {
      setSearchLoading(true);
      setShowResults(true);
      const { data } = await searchAPI.global(trimmed);
      setSearchResults(data?.data?.results || {});
    } catch (error) {
      toast.error(error.response?.data?.error || 'Search failed');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSelectResult = (path) => {
    if (path) {
      navigate(path);
    }
    setShowResults(false);
    setSearchResults(null);
    setSearchQuery('');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const resultSections = useMemo(() => {
    if (!searchResults) return [];
    return [
      {
        title: 'Students',
        key: 'students',
        emptyMessage: 'No students found',
        render: (student) => ({
          id: student._id,
          title: student.studentName,
          subtitle: student.rscNumber,
          extra: student.center?.centerName,
          path: `/students/${student._id}`
        })
      },
      {
        title: 'Centers',
        key: 'centers',
        emptyMessage: 'No centers found',
        render: (center) => ({
          id: center._id,
          title: center.centerName,
          subtitle: `${center.city || ''} ${center.state || ''}`.trim(),
          path: `/centers/${center._id}`
        })
      },
      {
        title: 'Hostels',
        key: 'hostels',
        emptyMessage: 'No hostels found',
        render: (hostel) => ({
          id: hostel._id,
          title: hostel.name,
          subtitle: hostel.type,
          extra: hostel.center?.centerName,
          path: `/hostels/${hostel._id}`
        })
      },
      {
        title: 'Mess Facilities',
        key: 'messes',
        emptyMessage: 'No mess facilities found',
        render: (mess) => ({
          id: mess._id,
          title: mess.messName,
          subtitle: mess.status,
          extra: mess.center?.centerName,
          path: `/mess/${mess._id}`
        })
      },
      {
        title: 'Transactions',
        key: 'transactions',
        emptyMessage: 'No transactions found',
        render: (txn) => ({
          id: txn._id,
          title: txn.details,
          subtitle: `${txn.category} • ₹${txn.amount}`,
          extra: txn.center?.centerName,
          path: `/transactions/${txn._id}`
        })
      },
      {
        title: 'Users',
        key: 'users',
        emptyMessage: 'No users found',
        render: (usr) => ({
          id: usr._id,
          title: `${usr.firstName} ${usr.lastName}`,
          subtitle: usr.email,
          extra: usr.role,
          path: `/users/${usr._id}`
        })
      }
    ];
  }, [searchResults]);

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="relative flex-1" ref={searchRef}>
          {isAdmin ? (
            <>
              <SearchBar
                placeholder="Search students, centers, transactions..."
                value={searchQuery}
                onChange={(value) => {
                  setSearchQuery(value);
                  if (!value) {
                    setShowResults(false);
                    setSearchResults(null);
                  }
                }}
                onSearch={handleSearch}
                loading={searchLoading}
              />

              {showResults && searchResults && (
                <div className="absolute mt-2 w-[28rem] bg-white border border-gray-200 rounded-xl shadow-xl z-50">
                  {resultSections.map((section) => {
                    const items = searchResults[section.key] || [];
                    if (items.length === 0) return null;
                    return (
                      <div key={section.key} className="px-4 py-3 border-b last:border-b-0">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">{section.title}</p>
                        <div className="space-y-2">
                          {items.map((item) => {
                            const info = section.render(item);
                            return (
                              <button
                                key={info.id}
                                className="w-full text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg px-3 py-2 transition-colors"
                                onClick={() => handleSelectResult(info.path)}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-medium text-gray-900">{info.title}</span>
                                  {info.extra && <span className="text-xs text-gray-500">{info.extra}</span>}
                                </div>
                                {info.subtitle && <p className="text-xs text-gray-500 mt-1">{info.subtitle}</p>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  {!resultSections.some((section) => (searchResults?.[section.key] || []).length) && (
                    <div className="px-4 py-6 text-center text-sm text-gray-500">
                      No results for "{searchQuery}"
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="px-4 py-2 bg-gray-100 rounded-lg">
              <p className="text-sm font-semibold text-gray-700">{portalTitle}</p>
              <p className="text-xs text-gray-500">
                You are viewing data scoped to your assigned permissions.
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-4">
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <BarChart3 className="w-5 h-5 text-gray-600" />
          </button>
          
          <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.role || 'Admin'}
              </p>
              <p className="text-xs text-gray-500">{user?.email || 'admin@hms.com'}</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
              {getInitials(user?.email)}
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;