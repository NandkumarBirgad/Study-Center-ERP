import React, { useEffect, useState } from 'react';
import { Building2, Users, Hotel, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import StatCard from '../../components/cards/StatCard';
import LoadingSpinner from '../../components/common/LoadSpinner';
import { dashboardAPI } from '../../api';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [centerSummary, setCenterSummary] = useState([]);
  const [transactionSummary, setTransactionSummary] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [recentStudents, setRecentStudents] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, centersRes, txRes, categoryRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getCentersSummary(),
        dashboardAPI.getTransactionsSummary(),
        dashboardAPI.getCategoryBreakdown()
      ]);

      const statsData = statsRes?.data?.data || {};
      setDashboardStats(statsData.stats || {});
      setRecentStudents(statsData.recentStudents || []);
      setRecentTransactions(statsData.recentTransactions || []);

      setCenterSummary(centersRes?.data?.data?.centers || []);
      setTransactionSummary(txRes?.data?.data || null);
      setCategoryBreakdown(categoryRes?.data?.data?.breakdown || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  const stats = dashboardStats || {};
  const net = stats.net || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Monitor performance, allocations, and finances.</p>
        </div>
        <button className="btn-primary" onClick={fetchDashboardData}>
          Refresh Overview
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Centers"
          value={stats.centers || 0}
          icon={Building2}
          gradient="from-blue-500 to-blue-600"
          trend={12}
        />
        <StatCard
          title="Total Students"
          value={(stats.students || 0).toLocaleString()}
          icon={Users}
          gradient="from-purple-500 to-purple-600"
          trend={8}
        />
        <StatCard
          title="Hostels & Mess"
          value={((stats.hostels || 0) + (stats.messes || 0)).toLocaleString()}
          icon={Hotel}
          gradient="from-green-500 to-green-600"
          trend={5}
        />
        <StatCard
          title="Net Revenue"
          value={`₹${(net / 100000).toFixed(1)}L`}
          icon={DollarSign}
          gradient={net >= 0 ? 'from-emerald-500 to-emerald-600' : 'from-red-500 to-red-600'}
          trend={net >= 0 ? 15 : -7}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Revenue Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 bg-emerald-50 rounded-lg">
              <p className="text-xs text-emerald-700 uppercase">Total Credits</p>
              <p className="text-lg font-semibold text-emerald-800">
                ₹{(transactionSummary?.credit || 0).toLocaleString()}
              </p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="text-xs text-red-700 uppercase">Total Debits</p>
              <p className="text-lg font-semibold text-red-800">
                ₹{(transactionSummary?.debit || 0).toLocaleString()}
              </p>
            </div>
            <div className="p-4 bg-indigo-50 rounded-lg">
              <p className="text-xs text-indigo-700 uppercase">Net Balance</p>
              <p className="text-lg font-semibold text-indigo-800">
                ₹{(transactionSummary?.net || 0).toLocaleString()}
              </p>
            </div>
          </div>
          <div className="mt-4">
            {categoryBreakdown.length === 0 ? (
              <p className="text-sm text-gray-500">No category breakdown available.</p>
            ) : (
              <div className="space-y-3">
                {categoryBreakdown.map((category) => {
                  const total = category.total || 0;
                  const maxTotal = Math.max(...categoryBreakdown.map((c) => c.total || 1));
                  const widthPercent = Math.max((total / maxTotal) * 100, 10);
                  return (
                    <div key={category.category}>
                      <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span className="font-medium text-gray-800">{category.category}</span>
                        <span>₹{total.toLocaleString()}</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            category.type === 'CREDIT' ? 'bg-emerald-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Top Centers by Revenue</h2>
          <div className="space-y-3">
            {centerSummary.slice(0, 5).map((center) => (
              <div key={center._id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between text-sm font-medium text-gray-900">
                  <span>{center.centerName}</span>
                  <span>₹{(center.revenue || 0).toLocaleString()}</span>
                </div>
                <p className="text-xs text-gray-500">
                  Students: {center.students} • Hostels: {center.hostels} • Mess: {center.messes}
                </p>
              </div>
            ))}
            {centerSummary.length === 0 && (
              <p className="text-sm text-gray-500">No centers available.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Students</h2>
          <div className="space-y-3">
            {recentStudents.map((student) => (
              <div
                key={student._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900">{student.studentName}</p>
                  <p className="text-xs text-gray-500">
                    RSC: {student.rscNumber} &middot; {student.center?.centerName || 'Center not assigned'}
                  </p>
                </div>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                  New
                </span>
              </div>
            ))}
            {recentStudents.length === 0 && (
              <p className="text-sm text-gray-500">No recent student activity.</p>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Transactions</h2>
          <div className="space-y-3">
            {recentTransactions.map((t) => (
              <div
                key={t._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900">{t.details || 'Transaction'}</p>
                  <p className="text-xs text-gray-500">
                    {t.category} &middot; {t.center?.centerName || 'Center'}
                  </p>
                </div>
                <span
                  className={`font-semibold text-sm ${
                    t.type === 'DEBIT' ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  {t.type === 'DEBIT' ? '-' : '+'} ₹{t.amount?.toLocaleString() || '0'}
                </span>
              </div>
            ))}
            {recentTransactions.length === 0 && (
              <p className="text-sm text-gray-500">No recent financial activity.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
