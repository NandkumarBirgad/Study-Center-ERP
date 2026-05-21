import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { TrendingUp, TrendingDown, RefreshCw, ArrowRight } from 'lucide-react';
import { dashboardAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadSpinner';
import { useNavigate } from 'react-router-dom';

const AccountantDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true); else setLoading(true);
      const [summaryRes, breakdownRes] = await Promise.all([
        dashboardAPI.getTransactionsSummary(),
        dashboardAPI.getCategoryBreakdown(),
      ]);
      const summaryPayload = summaryRes?.data?.data;
      setSummary(summaryPayload);
      setCategoryBreakdown(breakdownRes?.data?.data?.breakdown || []);
      setRecentTransactions(summaryPayload?.transactions || []);
    } catch {
      toast.error('Unable to load accounting overview');
    } finally { setLoading(false); setRefreshing(false); }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const credit = summary?.credit || 0;
  const debit = summary?.debit || 0;
  const net = summary?.net || 0;
  const maxCat = categoryBreakdown.reduce((m, c) => Math.max(m, c.total || 0), 1);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Accounting Dashboard</h1>
          <p className="page-subtitle">Review credits, debits, and category-wise spending in real time</p>
        </div>
        <button className="btn-secondary" onClick={() => fetchData(true)} disabled={refreshing}>
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Credits</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">₹{credit.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">All-time inflows</p>
        </div>
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Debits</p>
            <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">₹{debit.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">All-time outflows</p>
        </div>
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Net Balance</p>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${net >= 0 ? 'bg-blue-100' : 'bg-orange-100'}`}>
              <TrendingUp className={`w-4 h-4 ${net >= 0 ? 'text-[#1a6fdf]' : 'text-orange-600'}`} />
            </div>
          </div>
          <p className={`text-2xl font-bold ${net >= 0 ? 'text-[#1a6fdf]' : 'text-orange-600'}`}>₹{net.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">Current position</p>
        </div>
      </div>

      {/* Breakdown + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Category Breakdown */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Category Breakdown</h2>
            <button onClick={() => navigate('/finance')} className="text-xs text-[#1a6fdf] hover:underline flex items-center gap-1">
              View Finance <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">No categorized transactions yet</p>
          ) : (
            <div className="space-y-4">
              {categoryBreakdown.map((cat) => {
                const pct = Math.min(100, Math.max(6, Math.round((cat.total / maxCat) * 100)));
                return (
                  <div key={cat.category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-800">{cat.category}</span>
                      <span className="text-gray-500">₹{(cat.total || 0).toLocaleString()} <span className={`font-semibold ${cat.type === 'CREDIT' ? 'text-emerald-600' : 'text-red-600'}`}>• {cat.type}</span></span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${cat.type === 'CREDIT' ? 'bg-emerald-500' : 'bg-red-400'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Recent Activity</h2>
            <span className="badge-gray">{recentTransactions.length} entries</span>
          </div>
          <div className="space-y-2">
            {recentTransactions.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-8">No transactions yet</p>
            )}
            {recentTransactions.map((t) => (
              <div key={t._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => navigate(`/transactions/${t._id}`)}>
                <div className="flex-1 min-w-0 pr-2">
                  <p className="text-sm font-medium text-gray-900 truncate">{t.details || 'Transaction'}</p>
                  <p className="text-xs text-gray-500">{t.category} · {t.center?.centerName || '—'}</p>
                </div>
                <span className={`text-sm font-bold flex-shrink-0 ${t.type === 'DEBIT' ? 'text-red-600' : 'text-emerald-600'}`}>
                  {t.type === 'DEBIT' ? '−' : '+'} ₹{(t.amount || 0).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountantDashboard;
