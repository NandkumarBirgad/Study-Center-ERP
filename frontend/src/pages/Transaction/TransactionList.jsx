import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, TrendingUp, TrendingDown } from 'lucide-react';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadSpinner';
import TransactionForm from '../../components/forms/TransactionForm';
import { transactionAPI, centerAPI, studentAPI } from '../../api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const TransactionsList = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [centers, setCenters] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [filterCenter, setFilterCenter] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [transactionsData, centersData, studentsData] = await Promise.all([
        transactionAPI.getAll(),
        centerAPI.getAll(),
        studentAPI.getAll(),
      ]);

      setTransactions(transactionsData?.data?.transactions || []);
      setCenters(centersData?.data?.centers || []);
      setStudents(studentsData?.data?.students || []);
    } catch (error) {
      toast.error('Failed to fetch transactions');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      // Map form fields to backend model fields
      const transactionData = {
        type: data.type,
        category: data.category,
        amount: data.amount,
        date: data.date,
        center: data.center,
        admission: data.student || null, // Map student to admission
        details: data.description || '', // Map description to details
        remark: data.remark || ''
      };
      await transactionAPI.create(transactionData);
      toast.success('Transaction created successfully');
      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to create transaction');
    }
  };

  const handleUpdate = async (data) => {
    try {
      // Map form fields to backend model fields
      const transactionData = {
        type: data.type,
        category: data.category,
        amount: data.amount,
        date: data.date,
        center: data.center,
        admission: data.student || data.admission || null, // Map student to admission
        details: data.description || data.details || '', // Map description to details
        remark: data.remark || ''
      };
      await transactionAPI.update(selectedTransaction._id, transactionData);
      toast.success('Transaction updated successfully');
      setShowForm(false);
      setSelectedTransaction(null);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to update transaction');
    }
  };

  // 🔹 Filter logic
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesCenter =
      filterCenter === 'all' || transaction.center?._id === filterCenter;

    const matchesType =
      filterType === 'all' || transaction.type === filterType;

    const transactionDate = new Date(transaction.date);
    const matchesDateRange =
      (!dateRange.start || transactionDate >= new Date(dateRange.start)) &&
      (!dateRange.end || transactionDate <= new Date(dateRange.end));

    return matchesCenter && matchesType && matchesDateRange;
  });

  // 🔹 Calculate totals based on CREDIT/DEBIT
  const calculateStats = () => {
    const credit = filteredTransactions
      .filter((t) => t.type === 'CREDIT')
      .reduce((sum, t) => sum + (t.amount || 0), 0);

    const debit = filteredTransactions
      .filter((t) => t.type === 'DEBIT')
      .reduce((sum, t) => sum + (t.amount || 0), 0);

    return { credit, debit, net: credit - debit };
  };

  const stats = calculateStats();

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-600 mt-1">
            Track all financial transactions across centers
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export
          </button>
          <button
            onClick={() => {
              setSelectedTransaction(null);
              setShowForm(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Credit</p>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-green-600">
            ₹{stats.credit.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {filteredTransactions.filter((t) => t.type === 'CREDIT').length} transactions
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Debit</p>
            <TrendingDown className="w-5 h-5 text-red-600" />
          </div>
          <p className="text-3xl font-bold text-red-600">
            ₹{stats.debit.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {filteredTransactions.filter((t) => t.type === 'DEBIT').length} transactions
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-gray-600 mb-2">Net Balance</p>
          <p
            className={`text-3xl font-bold ${
              stats.net >= 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            ₹{stats.net.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {filteredTransactions.length} total transactions
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select
            value={filterCenter}
            onChange={(e) => setFilterCenter(e.target.value)}
            className="input"
          >
            <option value="all">All Centers</option>
            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.centerName}
              </option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="input"
          >
            <option value="all">All Types</option>
            <option value="CREDIT">Credit</option>
            <option value="DEBIT">Debit</option>
          </select>

          <input
            type="date"
            value={dateRange.start}
            onChange={(e) =>
              setDateRange((prev) => ({ ...prev, start: e.target.value }))
            }
            className="input"
          />

          <input
            type="date"
            value={dateRange.end}
            onChange={(e) =>
              setDateRange((prev) => ({ ...prev, end: e.target.value }))
            }
            className="input"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Center</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    No transactions found
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction) => (
                  <tr 
                    key={transaction._id} 
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => navigate(`/transactions/${transaction._id}`)}
                  >
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {transaction.date
                        ? format(new Date(transaction.date), 'dd MMM yyyy')
                        : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {transaction.details}
                      {transaction.remark && (
                        <p className="text-xs text-gray-500 mt-1">
                          {transaction.remark}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {transaction.category || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          transaction.type === 'CREDIT'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {transaction.center?.centerName || '-'}
                    </td>
                    <td className="px-6 py-4 text-right font-semibold">
                      <span
                        className={
                          transaction.type === 'CREDIT'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }
                      >
                        {transaction.type === 'CREDIT' ? '+' : '-'}₹
                        {transaction.amount?.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {transaction.admission
                        ? transaction.admission.studentName
                        : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setSelectedTransaction(null);
        }}
        title={selectedTransaction ? 'Edit Transaction' : 'Add New Transaction'}
        size="lg"
      >
        <TransactionForm
          initialData={selectedTransaction ? {
            ...selectedTransaction,
            center: selectedTransaction.center?._id || selectedTransaction.center,
            student: selectedTransaction.admission?._id || selectedTransaction.admission || '',
            description: selectedTransaction.details || '',
            date: selectedTransaction.date 
              ? (typeof selectedTransaction.date === 'string' 
                  ? selectedTransaction.date.split('T')[0] 
                  : new Date(selectedTransaction.date).toISOString().split('T')[0])
              : new Date().toISOString().split('T')[0]
          } : null}
          centers={centers}
          students={students}
          onSubmit={selectedTransaction ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setSelectedTransaction(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default TransactionsList;
