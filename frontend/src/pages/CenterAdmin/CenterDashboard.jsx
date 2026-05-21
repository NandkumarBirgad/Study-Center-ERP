import React, { useEffect, useState, useCallback } from 'react';
import {
  Users, Hotel, UtensilsCrossed, BookOpen,
  CreditCard, TrendingUp, AlertCircle, RefreshCw,
  DoorOpen, IndianRupee, BookMarked, BedDouble,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { centerAdminAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadSpinner';
import StatCard from '../../components/cards/StatCard';
import toast from 'react-hot-toast';

// ── Circular progress ring (same as admin dashboard) ─────────────────────────
const RingChart = ({ value, max, color, label }) => {
  const r = 70;
  const circumference = 2 * Math.PI * r;
  const pct = max > 0 ? value / max : 0;
  const offset = circumference - pct * circumference;
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r={r} stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
          <circle
            cx="80" cy="80" r={r}
            stroke={color} strokeWidth="12" fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-gray-800">{max > 0 ? Math.round(pct * 100) : 0}%</span>
          <span className="text-xs text-gray-500">{label}</span>
        </div>
      </div>
    </div>
  );
};

// ── Quick-action link card ────────────────────────────────────────────────────
const QuickLink = ({ emoji, label, path, color }) => (
  <a
    href={path}
    className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center cursor-pointer transition-all hover:shadow-md"
    style={{ borderColor: `${color}30`, background: `${color}08` }}
  >
    <span className="text-2xl">{emoji}</span>
    <span className="text-xs font-semibold" style={{ color }}>{label}</span>
  </a>
);

// ─────────────────────────────────────────────────────────────────────────────
const CenterDashboard = () => {
  const { user } = useAuth();
  const centerId = user?.centerId;
  const [stats, setStats]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = useCallback(async (isRefresh = false) => {
    if (!centerId) { setLoading(false); return; }
    try {
      if (isRefresh) setRefreshing(true); else setLoading(true);
      const { data } = await centerAdminAPI.getDashboard(centerId);
      setStats(data?.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [centerId]);

  useEffect(() => { fetch(); }, [fetch]);

  /* ── Guards ── */
  if (!centerId) return (
    <div className="empty-state">
      <div className="empty-state-icon"><AlertCircle className="w-7 h-7" /></div>
      <p className="font-semibold text-gray-600">No center linked to your account.</p>
      <p className="text-sm text-gray-400 mt-1">Please contact your Super Admin.</p>
    </div>
  );

  if (loading) return <LoadingSpinner fullScreen />;

  const s = stats || {};

  /* ── Top stat cards — same pattern as admin dashboard ── */
  const statCards = [
    {
      title: 'Total Students',
      value: (s.totalStudents || 0).toLocaleString(),
      icon: Users,
      gradient: 'bg-[#1a6fdf]',
      subtitle: 'Currently active',
    },
    {
      title: 'Hostel Students',
      value: (s.hostelStudents || 0).toLocaleString(),
      icon: BedDouble,
      gradient: 'bg-violet-600',
      subtitle: `${s.occupiedBeds || 0} of ${s.totalBeds || 0} beds occupied`,
    },
    {
      title: 'Mess Students',
      value: (s.messStudents || 0).toLocaleString(),
      icon: UtensilsCrossed,
      gradient: 'bg-cyan-600',
      subtitle: 'Registered for mess',
    },
    {
      title: 'Issued Books',
      value: (s.issuedBooks || 0).toLocaleString(),
      icon: BookMarked,
      gradient: 'bg-amber-500',
      subtitle: s.overdueBooks > 0 ? `${s.overdueBooks} overdue` : 'No overdue',
    },
  ];

  /* ── Second row ── */
  const rowTwo = [
    {
      title: 'Pending Fees',
      value: (s.pendingFees || 0).toLocaleString(),
      icon: AlertCircle,
      gradient: 'bg-red-500',
      subtitle: 'Students with expired validity',
    },
    {
      title: 'Monthly Collection',
      value: `₹${(s.monthlyCollection || 0).toLocaleString()}`,
      icon: IndianRupee,
      gradient: 'bg-emerald-600',
      subtitle: 'This month',
    },
    {
      title: 'Empty Rooms',
      value: (s.emptyRooms || 0).toLocaleString(),
      icon: DoorOpen,
      gradient: 'bg-slate-500',
      subtitle: `${s.availableBeds || 0} beds available`,
    },
    {
      title: 'Total Revenue',
      value: `₹${(s.totalRevenue || 0).toLocaleString()}`,
      icon: TrendingUp,
      gradient: 'bg-teal-600',
      subtitle: 'All-time collection',
    },
  ];

  return (
    <div className="space-y-6">

      {/* ── Page Header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">{user?.centerName || 'Center'} — Live Overview</p>
        </div>
        <button
          className="btn-secondary"
          onClick={() => fetch(true)}
          disabled={refreshing}
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* ── Row 1 — 4 stat cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(c => <StatCard key={c.title} {...c} />)}
      </div>

      {/* ── Row 2 — 4 more stat cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {rowTwo.map(c => <StatCard key={c.title} {...c} />)}
      </div>

      {/* ── Bottom panels ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Hostel Occupancy ring */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Hotel className="w-5 h-5 text-amber-500" />
              Hostel Occupancy
            </h2>
            <span className="badge badge-yellow">{s.totalRooms || 0} rooms</span>
          </div>

          <div className="flex flex-col items-center py-4">
            <RingChart
              value={s.occupiedBeds || 0}
              max={s.totalBeds || 0}
              color="#f59e0b"
              label="Occupied"
            />
            <div className="grid grid-cols-3 gap-6 mt-6 w-full text-center">
              {[
                { label: 'Total Beds', val: s.totalBeds || 0,    color: '#374151' },
                { label: 'Occupied',   val: s.occupiedBeds || 0, color: '#f59e0b' },
                { label: 'Available',  val: s.availableBeds || 0, color: '#10b981' },
              ].map(i => (
                <div key={i.label}>
                  <p className="text-xs text-gray-400 font-medium uppercase">{i.label}</p>
                  <p className="text-xl font-bold mt-0.5" style={{ color: i.color }}>{i.val}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-500" />
              Financial Summary
            </h2>
          </div>

          <div className="space-y-4">
            {/* Monthly highlight */}
            <div className="rounded-xl p-5 border border-emerald-100 bg-emerald-50 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">This Month's Collection</p>
                <p className="text-3xl font-bold text-emerald-700 mt-1">
                  ₹{(s.monthlyCollection || 0).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                <IndianRupee className="w-6 h-6 text-emerald-600" />
              </div>
            </div>

            {/* Two-column grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-lg border border-red-100 bg-red-50">
                <p className="text-xs text-gray-500 mb-1">Pending Fees</p>
                <p className="text-xl font-bold text-red-600">{s.pendingFees || 0} students</p>
              </div>
              <div className="p-4 rounded-lg border border-blue-100 bg-blue-50">
                <p className="text-xs text-gray-500 mb-1">All-Time Revenue</p>
                <p className="text-xl font-bold text-blue-700">₹{(s.totalRevenue || 0).toLocaleString()}</p>
              </div>
            </div>

            {/* Library + Overdue row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-lg border border-amber-100 bg-amber-50">
                <p className="text-xs text-gray-500 mb-1">Books Issued</p>
                <p className="text-xl font-bold text-amber-600">{s.issuedBooks || 0}</p>
              </div>
              <div className="p-4 rounded-lg border border-orange-100 bg-orange-50">
                <p className="text-xs text-gray-500 mb-1">Overdue Books</p>
                <p className="text-xl font-bold text-orange-600">{s.overdueBooks || 0}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { emoji: '🎓', label: 'New Admission',  path: '/center/admission', color: '#1a6fdf' },
            { emoji: '💰', label: 'Collect Fee',    path: '/center/fees',      color: '#10b981' },
            { emoji: '🛏️', label: 'Allocate Bed',   path: '/center/hostel',    color: '#f59e0b' },
            { emoji: '🍽️', label: 'Mark Meal',      path: '/center/mess',      color: '#06b6d4' },
            { emoji: '📚', label: 'Issue Book',     path: '/center/library',   color: '#8b5cf6' },
            { emoji: '📋', label: 'Pending Fees',   path: '/center/fees?tab=pending', color: '#ef4444' },
          ].map(q => <QuickLink key={q.label} {...q} />)}
        </div>
      </div>

    </div>
  );
};

export default CenterDashboard;
