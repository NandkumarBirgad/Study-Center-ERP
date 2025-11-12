import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Building2, Users, Hotel, UtensilsCrossed, DollarSign } from 'lucide-react';
import { dashboardAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadSpinner';
import StatCard from '../../components/cards/StatCard';

const CenterDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [centerSummary, setCenterSummary] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentStudents, setRecentStudents] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, centersRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getCentersSummary(),
      ]);

      const statsPayload = statsRes?.data?.data;
      const centersPayload = centersRes?.data?.data?.centers || [];

      setStats(statsPayload?.stats || {});
      setRecentStudents(statsPayload?.recentStudents || []);
      setRecentTransactions(statsPayload?.recentTransactions || []);
      setCenterSummary(centersPayload[0] || null);
    } catch (error) {
      toast.error('Unable to load center overview');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  const totalStudents = stats?.students || 0;
  const totalHostels = stats?.hostels || 0;
  const totalMesses = stats?.messes || 0;
  const net = stats?.net || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Center Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Monitor your center’s performance, occupancy and financial activity.
          </p>
        </div>
        <button className="btn-primary" onClick={fetchData}>
          Refresh Overview
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Center"
          value={centerSummary?.centerName || 'Assigned'}
          icon={Building2}
          gradient="from-indigo-500 to-indigo-600"
        />
        <StatCard
          title="Students"
          value={totalStudents.toLocaleString()}
          icon={Users}
          gradient="from-purple-500 to-purple-600"
        />
        <StatCard
          title="Hostels"
          value={totalHostels.toLocaleString()}
          icon={Hotel}
          gradient="from-blue-500 to-blue-600"
        />
        <StatCard
          title="Mess Facilities"
          value={totalMesses.toLocaleString()}
          icon={UtensilsCrossed}
          gradient="from-amber-500 to-amber-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Center Snapshot</h2>
          {centerSummary ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-4 bg-indigo-50 rounded-lg">
                <p className="text-xs text-indigo-700 uppercase">Location</p>
                <p className="text-lg font-semibold text-indigo-800">
                  {centerSummary.city}, {centerSummary.state}
                </p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="text-xs text-purple-700 uppercase">Students</p>
                <p className="text-lg font-semibold text-purple-800">{centerSummary.students}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700 uppercase">Hostels</p>
                <p className="text-lg font-semibold text-blue-800">{centerSummary.hostels}</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-lg">
                <p className="text-xs text-amber-700 uppercase">Mess Facilities</p>
                <p className="text-lg font-semibold text-amber-800">{centerSummary.messes}</p>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-500">
              No center assignment detected. Please contact an administrator.
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Financial Summary</h2>
          <div className="space-y-3">
            <div className="p-4 bg-emerald-50 rounded-lg">
              <p className="text-xs text-emerald-700 uppercase">Net Balance</p>
              <p className="text-lg font-semibold text-emerald-800">
                ₹{(net || 0).toLocaleString()}
              </p>
            </div>
            <div className="p-4 bg-gray-50 border border-gray-100 rounded-lg flex items-center space-x-3">
              <DollarSign className="w-8 h-8 text-emerald-500" />
              <div>
                <p className="text-sm font-semibold text-gray-800">Recent Transactions</p>
                <p className="text-xs text-gray-500">
                  Showing the five most recent entries for your center.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Students</h2>
          <div className="space-y-3">
            {recentStudents.length === 0 && (
              <p className="text-sm text-gray-500">No recent student activity.</p>
            )}
            {recentStudents.map((student) => (
              <div
                key={student._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">{student.studentName}</p>
                  <p className="text-xs text-gray-500">RSC: {student.rscNumber}</p>
                </div>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                  New
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Transactions</h2>
          <div className="space-y-3">
            {recentTransactions.length === 0 && (
              <p className="text-sm text-gray-500">No recent financial activity.</p>
            )}
            {recentTransactions.map((transaction) => (
              <div
                key={transaction._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {transaction.details || 'Transaction'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {transaction.category} • {transaction.type}
                  </p>
                </div>
                <span
                  className={`font-semibold text-sm ${
                    transaction.type === 'DEBIT' ? 'text-red-600' : 'text-emerald-600'
                  }`}
                >
                  {transaction.type === 'DEBIT' ? '-' : '+'} ₹{(transaction.amount || 0).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CenterDashboard;

