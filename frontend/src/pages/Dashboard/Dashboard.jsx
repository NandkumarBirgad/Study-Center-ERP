import React, { useEffect, useState } from 'react';
import { Users, GraduationCap, DollarSign, Activity, Hotel, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import StatCard from '../../components/cards/StatCard';
import LoadingSpinner from '../../components/common/LoadSpinner';
import { dashboardApi } from '../../api/dashboard';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true); else setLoading(true);
      const res = await dashboardApi.getStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false); setRefreshing(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const net = (stats?.monthlyRevenue || 0) - (stats?.monthlyExpenses || 0);

  const statCards = [
    { title: 'Total Students', value: (stats?.totalStudents || 0).toLocaleString(), icon: Users, gradient: 'bg-[#1a6fdf]', trend: 5 },
    { title: 'Scholarship Students', value: (stats?.scholarshipStudents || 0).toLocaleString(), icon: GraduationCap, gradient: 'bg-violet-600', trend: 12 },
    { title: 'Monthly Revenue', value: `₹${(stats?.monthlyRevenue || 0).toLocaleString()}`, icon: DollarSign, gradient: 'bg-emerald-600', trend: 15 },
    { title: 'Monthly Expenses', value: `₹${(stats?.monthlyExpenses || 0).toLocaleString()}`, icon: Activity, gradient: 'bg-red-600', trend: -2 },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Overview of Raisina Multi-Center ERP performance</p>
        </div>
        <button
          className="btn-secondary"
          onClick={() => fetchDashboardData(true)}
          disabled={refreshing}
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((c) => (
          <StatCard key={c.title} {...c} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Hostel Occupancy */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Hotel className="w-5 h-5 text-amber-500" />
              Hostel Occupancy
            </h2>
          </div>
          
          <div className="flex flex-col items-center justify-center py-6">
             <div className="relative w-40 h-40">
                <svg className="w-full h-full transform -rotate-90">
                   <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-100" />
                   <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" 
                     strokeDasharray={440} 
                     strokeDashoffset={stats?.hostelCapacity ? 440 - (440 * stats.hostelOccupied) / stats.hostelCapacity : 440} 
                     className="text-amber-500 transition-all duration-1000 ease-out" 
                   />
                </svg>
                <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-gray-800">
                    {stats?.hostelCapacity ? Math.round((stats.hostelOccupied / stats.hostelCapacity) * 100) : 0}%
                  </span>
                  <span className="text-xs text-gray-500">Occupied</span>
                </div>
             </div>
             
             <div className="flex gap-8 mt-6 w-full justify-center">
                <div className="text-center">
                   <p className="text-xs text-gray-500 font-medium uppercase">Total Beds</p>
                   <p className="text-xl font-bold text-gray-800">{stats?.hostelCapacity || 0}</p>
                </div>
                <div className="text-center">
                   <p className="text-xs text-gray-500 font-medium uppercase">Occupied</p>
                   <p className="text-xl font-bold text-amber-600">{stats?.hostelOccupied || 0}</p>
                </div>
                <div className="text-center">
                   <p className="text-xs text-gray-500 font-medium uppercase">Available</p>
                   <p className="text-xl font-bold text-emerald-600">{(stats?.hostelCapacity || 0) - (stats?.hostelOccupied || 0)}</p>
                </div>
             </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-900">Financial Summary (This Month)</h2>
          </div>
          
          <div className="space-y-6">
             <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-blue-800 uppercase tracking-wide">Net Profit / Loss</p>
                  <p className={`text-3xl font-bold mt-1 ${net >= 0 ? 'text-blue-700' : 'text-red-600'}`}>
                    {net >= 0 ? '+' : '-'}₹{Math.abs(net).toLocaleString()}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${net >= 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                  {net >= 0 ? <Activity className="w-6 h-6" /> : <DollarSign className="w-6 h-6" />}
                </div>
             </div>
             
             <div className="grid grid-cols-2 gap-4">
               <div className="p-4 border rounded-lg border-emerald-100 bg-emerald-50">
                 <p className="text-xs text-gray-500 mb-1">Fee Collection</p>
                 <p className="text-xl font-bold text-emerald-700">₹{(stats?.monthlyRevenue || 0).toLocaleString()}</p>
               </div>
               <div className="p-4 border rounded-lg border-red-100 bg-red-50">
                 <p className="text-xs text-gray-500 mb-1">Total Expenses</p>
                 <p className="text-xl font-bold text-red-700">₹{(stats?.monthlyExpenses || 0).toLocaleString()}</p>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
