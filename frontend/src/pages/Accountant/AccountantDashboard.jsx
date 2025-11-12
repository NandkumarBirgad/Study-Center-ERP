import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { DollarSign, TrendingUp, TrendingDown, PieChart } from 'lucide-react';
import { dashboardAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadSpinner';

const AccountantDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [summaryRes, breakdownRes] = await Promise.all([
        dashboardAPI.getTransactionsSummary(),
        dashboardAPI.getCategoryBreakdown(),
      ]);

      const summaryPayload = summaryRes?.data?.data;
      const breakdownPayload = breakdownRes?.data?.data?.breakdown || [];

      setSummary(summaryPayload);
      setCategoryBreakdown(breakdownPayload);
      setRecentTransactions(summaryPayload?.transactions || []);
    } catch (error) {
      toast.error('Unable to load accounting overview');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  const credit = summary?.credit || 0;
  const debit = summary?.debit || 0;
  const net = summary?.net || 0;

  const maxCategoryTotal = categoryBreakdown.reduce(
    (max, category) => Math.max(max, category.total || 0),
    1
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Accounting Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Review credits, debits, and category-wise spending in real time.
          </p>
        </div>
        <button className="btn-primary" onClick={fetchData}>
          Refresh Data
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card bg-emerald-50 border border-emerald-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-emerald-700 uppercase">Total Credits</p>
              <p className="text-2xl font-semibold text-emerald-900 mt-1">
                ₹{credit.toLocaleString()}
              </p>
            </div>
            <div className="rounded-full bg-emerald-100 p-3">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>

        <div className="card bg-rose-50 border border-rose-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-rose-700 uppercase">Total Debits</p>
              <p className="text-2xl font-semibold text-rose-900 mt-1">
                ₹{debit.toLocaleString()}
              </p>
            </div>
            <div className="rounded-full bg-rose-100 p-3">
              <TrendingDown className="w-6 h-6 text-rose-600" />
            </div>
          </div>
        </div>

        <div className="card bg-indigo-50 border border-indigo-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-indigo-700 uppercase">Net Balance</p>
              <p className="text-2xl font-semibold text-indigo-900 mt-1">
                ₹{net.toLocaleString()}
              </p>
            </div>
            <div className="rounded-full bg-indigo-100 p-3">
              <DollarSign className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Category Breakdown</h2>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-gray-500">No categorized transactions available.</p>
          ) : (
            <div className="space-y-3">
              {categoryBreakdown.map((category) => {
                const total = category.total || 0;
                const widthPercent = Math.min(
                  100,
                  Math.max(8, Math.round((total / maxCategoryTotal) * 100))
                );
                return (
                  <div key={category.category}>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span className="font-medium text-gray-800">{category.category}</span>
                      <span>
                        ₹{total.toLocaleString()} • {category.type}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1">
                      <div
                        className={`h-full ${
                          category.type === 'CREDIT' ? 'bg-emerald-500' : 'bg-rose-500'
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

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Overview</h2>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <PieChart className="w-5 h-5 text-indigo-600 mt-1" />
              <div>
                <p className="text-sm font-semibold text-gray-900">Distribution Insights</p>
                <p className="text-xs text-gray-500">
                  Review the spread of transactions across categories to stay on top of budget allocations.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <DollarSign className="w-5 h-5 text-emerald-600 mt-1" />
              <div>
                <p className="text-sm font-semibold text-gray-900">Export Ready</p>
                <p className="text-xs text-gray-500">
                  Use the transaction module to export detailed statements for audits and reporting.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Recent Transactions</h2>
          <span className="text-sm text-gray-500">
            Showing last {recentTransactions.length} entries
          </span>
        </div>

        <div className="space-y-3">
          {recentTransactions.length === 0 && (
            <p className="text-sm text-gray-500">No transactions recorded yet.</p>
          )}
          {recentTransactions.map((transaction) => (
            <div
              key={transaction._id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-900">{transaction.details || 'Transaction'}</p>
                <p className="text-xs text-gray-500">
                  {transaction.category} • {transaction.center?.centerName || 'Center'}
                </p>
              </div>
              <span
                className={`font-semibold ${
                  transaction.type === 'DEBIT' ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {transaction.type === 'DEBIT' ? '-' : '+'} ₹{(transaction.amount || 0).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AccountantDashboard;

