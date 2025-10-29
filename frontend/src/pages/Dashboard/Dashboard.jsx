import React, { useState, useEffect } from 'react';
import { Building2, Users, Hotel, DollarSign } from 'lucide-react';
import StatCard from '../../components/cards/StatCard';
import LoadingSpinner from '../../components/common/LoadSpinner';
import { centerAPI, studentAPI, hostelAPI, transactionAPI } from '../../api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    centers: 0,
    students: 0,
    hostels: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentStudents, setRecentStudents] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // ✅ Parallel API calls
      const [centerRes, studentRes, hostelRes, transactionRes] = await Promise.all([
        centerAPI.getAll(),
        studentAPI.getAll({ limit: 5 }),
        hostelAPI.getAll(),
        transactionAPI.getAll({ limit: 5 }),
      ]);

      // ✅ Extract correct arrays from responses
      const centers = centerRes?.data?.centers || [];
      const students = studentRes?.data?.students || [];
      const hostels = hostelRes?.data?.hostels || [];
      const transactions = transactionRes?.data?.transactions || [];

      // ✅ Compute stats safely
      const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);

      setStats({
        centers: centers.length,
        students: students.length,
        hostels: hostels.length,
        revenue: totalRevenue,
      });

      // ✅ Show recent 4
      setRecentStudents(students.slice(0, 4));
      setRecentTransactions(transactions.slice(0, 4));
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error('❌ Dashboard fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's your overview.</p>
        </div>
        <button className="btn-primary">Generate Report</button>
      </div>

      {/* 📊 Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Centers"
          value={stats.centers}
          icon={Building2}
          gradient="from-blue-500 to-blue-600"
          trend={12}
        />
        <StatCard
          title="Total Students"
          value={stats.students.toLocaleString()}
          icon={Users}
          gradient="from-purple-500 to-purple-600"
          trend={8}
        />
        <StatCard
          title="Total Hostels"
          value={stats.hostels}
          icon={Hotel}
          gradient="from-green-500 to-green-600"
          trend={5}
        />
        <StatCard
          title="Total Revenue"
          value={`₹${(stats.revenue / 100000).toFixed(1)}L`}
          icon={DollarSign}
          gradient="from-orange-500 to-orange-600"
          trend={15}
        />
      </div>

      {/* 🧑‍🎓 Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Students */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Students</h2>
          <div className="space-y-3">
            {recentStudents.map((student) => (
              <div
                key={student._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{student.studentName}</p>
                    <p className="text-sm text-gray-500">RSC: {student.rscNumber}</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  Active
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Transactions */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Transactions</h2>
          <div className="space-y-3">
            {recentTransactions.map((t, index) => (
              <div
                key={t._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {t.details || `Transaction #${1000 + index}`}
                  </p>
                  <p className="text-sm text-gray-500">{t.category || 'Miscellaneous'}</p>
                </div>
                <span
                  className={`font-semibold ${
                    t.type === 'DEBIT' ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  {t.type === 'DEBIT' ? '-' : '+'} ₹{t.amount?.toLocaleString() || '0'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
