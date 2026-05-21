import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Search, LogOut, ChevronDown, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { searchAPI } from '../../api';
import toast from 'react-hot-toast';

const portalLabels = {
  admin: { title: 'Admin', color: 'bg-[#1a6fdf]' },
  center: { title: 'Center Admin', color: 'bg-emerald-600' },
  accountant: { title: 'Accountant', color: 'bg-violet-600' }
};

const Header = ({ variant = 'admin', onToggleSidebar }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchRef = useRef(null);
  const userRef = useRef(null);

  const isAdmin = user?.role === 'ADMIN';
  const portal = portalLabels[variant] || portalLabels.admin;

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  const getInitials = (email) => {
    if (!email) return 'U';
    return email.charAt(0).toUpperCase();
  };

  const handleSearch = async (query) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    try {
      setSearchLoading(true);
      setShowResults(true);
      const { data } = await searchAPI.global(trimmed);
      setSearchResults(data?.data?.results || {});
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSelectResult = (path) => {
    if (path) navigate(path);
    setShowResults(false);
    setSearchResults(null);
    setSearchQuery('');
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const resultSections = useMemo(() => {
    if (!searchResults) return [];
    return [
      { title: 'Students', key: 'students', render: (s) => ({ id: s._id, title: s.studentName, subtitle: s.rscNumber, path: `/students/${s._id}` }) },
      { title: 'Centers', key: 'centers', render: (c) => ({ id: c._id, title: c.centerName, subtitle: `${c.city || ''} ${c.state || ''}`.trim(), path: `/centers/${c._id}` }) },
      { title: 'Transactions', key: 'transactions', render: (t) => ({ id: t._id, title: t.details, subtitle: `₹${t.amount} • ${t.category}`, path: `/transactions/${t._id}` }) },
    ];
  }, [searchResults]);

  const hasResults = resultSections.some(s => (searchResults?.[s.key] || []).length > 0);

  return (
    <header className="h-14 flex items-center justify-between px-5 bg-white border-b border-gray-200 z-20 flex-shrink-0">
      {/* Left: Search */}
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-80 max-w-sm" ref={searchRef}>
          {isAdmin ? (
            <>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                type="text"
                className="search-input"
                placeholder="Search students, centers, transactions…"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (!e.target.value) { setShowResults(false); setSearchResults(null); }
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
              />
              {/* Search Results Dropdown */}
              {showResults && (
                <div className="absolute top-full left-0 mt-1 w-96 bg-white rounded-lg border border-gray-200 shadow-xl z-50 overflow-hidden">
                  {searchLoading ? (
                    <div className="px-4 py-6 text-center text-sm text-gray-500">Searching…</div>
                  ) : hasResults ? (
                    resultSections.map((section) => {
                      const items = searchResults[section.key] || [];
                      if (!items.length) return null;
                      return (
                        <div key={section.key}>
                          <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{section.title}</p>
                          </div>
                          {items.map((item) => {
                            const info = section.render(item);
                            return (
                              <button
                                key={info.id}
                                className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0"
                                onClick={() => handleSelectResult(info.path)}
                              >
                                <p className="text-sm font-medium text-gray-900">{info.title}</p>
                                {info.subtitle && <p className="text-xs text-gray-500 mt-0.5">{info.subtitle}</p>}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })
                  ) : (
                    <div className="px-4 py-6 text-center text-sm text-gray-500">No results for "{searchQuery}"</div>
                  )}
                </div>
              )}
            </>
          ) : (
            <span className="text-sm font-medium text-gray-600">{portal.title} Portal</span>
          )}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1">
        <button className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full"></span>
        </button>

        <button className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors">
          <HelpCircle className="w-5 h-5" />
        </button>

        <div className="w-px h-6 bg-gray-200 mx-2" />

        {/* User Menu */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-gray-100 transition-colors"
          >
            <div className={`w-8 h-8 ${portal.color} rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
              {getInitials(user?.email)}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-gray-800 leading-none">{user?.role || 'Admin'}</p>
              <p className="text-xs text-gray-500 mt-0.5 max-w-[160px] truncate">{user?.email}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400 hidden sm:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-lg border border-gray-200 shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{user?.role}</p>
                <p className="text-sm text-gray-800 mt-0.5 truncate">{user?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;