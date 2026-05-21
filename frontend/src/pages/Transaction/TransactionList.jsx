import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, TrendingUp, TrendingDown, Filter, Search } from 'lucide-react';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadSpinner';
import TransactionForm from '../../components/forms/TransactionForm';
import { transactionAPI, centerAPI, studentAPI } from '../../api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const TransactionsList = ({ moduleType = 'ALL' }) => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [centers, setCenters] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [filterCenter, setFilterCenter] = useState('all');
  const [filterType, setFilterType] = useState(
    moduleType === 'FINANCE' ? 'CREDIT' : moduleType === 'EXPENSE' ? 'DEBIT' : 'all'
  );
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [search, setSearch] = useState('');

  useEffect(() => {
    setFilterType(moduleType === 'FINANCE' ? 'CREDIT' : moduleType === 'EXPENSE' ? 'DEBIT' : 'all');
  }, [moduleType]);

  useEffect(() => { fetchData(); }, []);

  const getPageMeta = () => {
    if (moduleType === 'FINANCE') return { title: 'Finance & Receipts', desc: 'Manage all inward payments and revenue', accent: 'emerald' };
    if (moduleType === 'EXPENSE') return { title: 'Expenses', desc: 'Track all outbound payments and costs', accent: 'red' };
    return { title: 'All Transactions', desc: 'View and manage all financial records', accent: 'blue' };
  };
  const { title, desc } = getPageMeta();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [txData, centersData, studentsData] = await Promise.all([
        transactionAPI.getAll(), centerAPI.getAll(), studentAPI.getAll(),
      ]);
      setTransactions(txData?.data?.transactions || txData?.data?.data?.transactions || []);
      setCenters(centersData?.data?.centers || centersData?.data?.data?.centers || centersData?.data?.data || []);
      setStudents(studentsData?.data?.students || studentsData?.data?.data?.students || []);
    } catch {
      toast.error('Failed to fetch transactions');
    } finally { setLoading(false); }
  };

  const handleCreate = async (data) => {
    try {
      await transactionAPI.create({ type: data.type, category: data.category, amount: data.amount, date: data.date, center: data.center, admission: data.student || null, details: data.description || '', remark: data.remark || '' });
      toast.success('Transaction created');
      setShowForm(false); fetchData();
    } catch (e) { toast.error(e.message || 'Failed to create'); }
  };

  const handleUpdate = async (data) => {
    try {
      await transactionAPI.update(selectedTransaction._id, { type: data.type, category: data.category, amount: data.amount, date: data.date, center: data.center, admission: data.student || data.admission || null, details: data.description || data.details || '', remark: data.remark || '' });
      toast.success('Transaction updated');
      setShowForm(false); setSelectedTransaction(null); fetchData();
    } catch (e) { toast.error(e.message || 'Failed to update'); }
  };

  const filtered = transactions.filter((t) => {
    const matchCenter = filterCenter === 'all' || t.center?._id === filterCenter;
    const matchType = filterType === 'all' || t.type === filterType;
    const d = new Date(t.date);
    const matchDate = (!dateRange.start || d >= new Date(dateRange.start)) && (!dateRange.end || d <= new Date(dateRange.end));
    const matchSearch = !search || (t.details || '').toLowerCase().includes(search.toLowerCase()) || (t.category || '').toLowerCase().includes(search.toLowerCase());
    return matchCenter && matchType && matchDate && matchSearch;
  });

  const credit = filtered.filter(t => t.type === 'CREDIT').reduce((s, t) => s + (t.amount || 0), 0);
  const debit = filtered.filter(t => t.type === 'DEBIT').reduce((s, t) => s + (t.amount || 0), 0);
  const net = credit - debit;

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{desc}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary"><Download className="w-4 h-4" /> Export</button>
          <button className="btn-primary" onClick={() => { setSelectedTransaction(null); setShowForm(true); }}>
            <Plus className="w-4 h-4" /> Add Entry
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {moduleType !== 'EXPENSE' && (
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Credits</p>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-emerald-600">₹{credit.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">{filtered.filter(t => t.type === 'CREDIT').length} transactions</p>
          </div>
        )}
        {moduleType !== 'FINANCE' && (
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Debits</p>
              <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-red-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-red-600">₹{debit.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">{filtered.filter(t => t.type === 'DEBIT').length} transactions</p>
          </div>
        )}
        {moduleType === 'ALL' && (
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Net Balance</p>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${net >= 0 ? 'bg-blue-100' : 'bg-orange-100'}`}>
                <TrendingUp className={`w-4 h-4 ${net >= 0 ? 'text-[#1a6fdf]' : 'text-orange-600'}`} />
              </div>
            </div>
            <p className={`text-2xl font-bold ${net >= 0 ? 'text-[#1a6fdf]' : 'text-orange-600'}`}>₹{net.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">{filtered.length} total records</p>
          </div>
        )}
        {moduleType !== 'ALL' && (
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Records</p>
              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                <Filter className="w-4 h-4 text-gray-500" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{filtered.length}</p>
            <p className="text-xs text-gray-500 mt-1">filtered entries</p>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" className="input pl-9 !py-1.5 !text-sm" placeholder="Search details, category…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={filterCenter} onChange={e => setFilterCenter(e.target.value)} className="input !py-1.5 !text-sm w-44">
          <option value="all">All Centers</option>
          {centers.map(c => <option key={c._id} value={c._id}>{c.centerName}</option>)}
        </select>
        {moduleType === 'ALL' && (
          <select value={filterType} onChange={e => setFilterType(e.target.value)} className="input !py-1.5 !text-sm w-36">
            <option value="all">All Types</option>
            <option value="CREDIT">Credit</option>
            <option value="DEBIT">Debit</option>
          </select>
        )}
        <input type="date" value={dateRange.start} onChange={e => setDateRange(p => ({ ...p, start: e.target.value }))} className="input !py-1.5 !text-sm w-36" />
        <input type="date" value={dateRange.end} onChange={e => setDateRange(p => ({ ...p, end: e.target.value }))} className="input !py-1.5 !text-sm w-36" />
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="min-w-full">
          <thead>
            <tr>
              <th className="table-header">Date</th>
              <th className="table-header">Details</th>
              <th className="table-header">Category</th>
              <th className="table-header">Type</th>
              <th className="table-header">Center</th>
              <th className="table-header">Student</th>
              <th className="table-header text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <div className="empty-state">
                    <div className="empty-state-icon"><TrendingUp className="w-6 h-6" /></div>
                    <p className="text-sm font-medium text-gray-700">No transactions found</p>
                    <p className="text-xs text-gray-400 mt-1">Try adjusting your filters</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t._id} className="table-row" onClick={() => navigate(`/transactions/${t._id}`)}>
                  <td className="table-cell text-gray-500">{t.date ? format(new Date(t.date), 'dd MMM yyyy') : '—'}</td>
                  <td className="table-cell">
                    <p className="font-medium text-gray-900">{t.details || '—'}</p>
                    {t.remark && <p className="text-xs text-gray-400 mt-0.5">{t.remark}</p>}
                  </td>
                  <td className="table-cell">{t.category || '—'}</td>
                  <td className="table-cell">
                    <span className={t.type === 'CREDIT' ? 'badge-green' : 'badge-red'}>{t.type}</span>
                  </td>
                  <td className="table-cell text-gray-500">{t.center?.centerName || '—'}</td>
                  <td className="table-cell text-gray-500">{t.admission?.studentName || '—'}</td>
                  <td className="table-cell text-right">
                    <span className={`font-bold ${t.type === 'CREDIT' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {t.type === 'CREDIT' ? '+' : '−'} ₹{(t.amount || 0).toLocaleString()}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setSelectedTransaction(null); }}
        title={selectedTransaction ? 'Edit Transaction' : `Add ${moduleType === 'EXPENSE' ? 'Expense' : 'Finance'} Entry`} size="lg">
        <TransactionForm
          initialData={selectedTransaction ? {
            ...selectedTransaction,
            center: selectedTransaction.center?._id || selectedTransaction.center,
            student: selectedTransaction.admission?._id || '',
            description: selectedTransaction.details || '',
            date: selectedTransaction.date
              ? (typeof selectedTransaction.date === 'string' ? selectedTransaction.date.split('T')[0] : new Date(selectedTransaction.date).toISOString().split('T')[0])
              : new Date().toISOString().split('T')[0]
          } : { type: moduleType === 'FINANCE' ? 'CREDIT' : moduleType === 'EXPENSE' ? 'DEBIT' : 'CREDIT' }}
          isFixedType={moduleType !== 'ALL'}
          centers={centers} students={students}
          onSubmit={selectedTransaction ? handleUpdate : handleCreate}
          onCancel={() => { setShowForm(false); setSelectedTransaction(null); }}
        />
      </Modal>
    </div>
  );
};

export default TransactionsList;
