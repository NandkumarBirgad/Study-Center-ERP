import React, { useState } from 'react';
import { Search, User, CreditCard, Hotel, Utensils, BookOpen, Shield, Calendar, CheckCircle, AlertTriangle, Clock, XCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const StatusBadge = ({ status }) => {
  const cfg = {
    'Active':         'bg-green-100 text-green-700',
    'Expiring Soon':  'bg-yellow-100 text-yellow-700',
    'Expired':        'bg-red-100 text-red-700',
    'Returned':       'bg-green-100 text-green-700',
    'Issued':         'bg-blue-100 text-blue-700',
    'Overdue':        'bg-red-100 text-red-700',
    'Granted':        'bg-green-100 text-green-700',
    'Denied':         'bg-red-100 text-red-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${cfg[status] || 'bg-gray-100 text-gray-700'}`}>{status}</span>
  );
};

const StudentHistoryPage = () => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('overview');

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      const res = await axios.get(`${API}/history/search?q=${query}`, { headers });
      setSearchResults(res.data.data || []);
    } catch (e) { toast.error('Search failed'); }
  };

  const loadHistory = async (prn) => {
    setLoading(true);
    setHistory(null);
    setSearchResults([]);
    setQuery(prn);
    try {
      const res = await axios.get(`${API}/history/${prn}`, { headers });
      setHistory(res.data.data);
      setTab('overview');
    } catch (e) {
      toast.error(e.response?.data?.error || 'History not found');
    } finally { setLoading(false); }
  };

  const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN') : '—';
  const fmtTime = (d) => d ? new Date(d).toLocaleString('en-IN') : '—';
  const currency = (n) => `₹${(n || 0).toLocaleString('en-IN')}`;

  const tabs = [
    { id: 'overview',  label: 'Overview',  icon: User },
    { id: 'fees',      label: 'Fees',       icon: CreditCard },
    { id: 'hostel',    label: 'Hostel',     icon: Hotel },
    { id: 'mess',      label: 'Mess',       icon: Utensils },
    { id: 'library',   label: 'Library',    icon: BookOpen },
    { id: 'access',    label: 'Access Logs',icon: Shield },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Student History Tracker</h1>
        <p className="text-gray-500 mt-1">Search by PRN, Name, Mobile, RSC Number or RFID Card</p>
      </div>

      {/* Search Bar */}
      <div className="card">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="Enter PRN-2026-XXXXXX, student name, mobile, or RSC number..."
              className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-base"
            />
          </div>
          <button onClick={handleSearch} className="btn-primary px-6">Search</button>
        </div>

        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="mt-3 border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100">
            {searchResults.map(s => (
              <button key={s._id} onClick={() => loadHistory(s.prn)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-indigo-50 transition-colors text-left">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm ${s.scholarshipStatus === 'Scholarship' ? 'bg-yellow-500' : 'bg-violet-600'}`}>
                    {(s.fullName || 'S').charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{s.fullName}</p>
                    <p className="text-xs text-gray-500">{s.mobile} · {s.centerId?.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-indigo-600">{s.prn || 'No PRN'}</p>
                  <p className="text-xs text-gray-400">{s.applicationId}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && (
        <div className="card text-center py-16">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading complete history...</p>
        </div>
      )}

      {history && (
        <>
          {/* Student Identity Card */}
          <div className="bg-gradient-to-r from-indigo-700 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-extrabold">
                  {history.student.fullName.charAt(0)}
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold">{history.student.fullName}</h2>
                  <p className="text-blue-200 text-sm mt-0.5">{history.student.course} · {history.student.center}</p>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {history.student.scholarshipStatus === 'Scholarship' && (
                      <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">🏅 Scholarship</span>
                    )}
                    <span className="bg-white/20 text-xs font-medium px-2 py-0.5 rounded-full">{history.student.applicationId}</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                <div className="bg-white/10 rounded-xl p-3 text-center">
                  <p className="text-blue-200 text-xs">PRN</p>
                  <p className="font-extrabold font-mono">{history.student.prn || '—'}</p>
                </div>
                <div className="bg-white/10 rounded-xl p-3 text-center">
                  <p className="text-blue-200 text-xs">RFID Card</p>
                  <p className="font-extrabold font-mono text-sm">{history.student.rfidCardNo}</p>
                </div>
                <div className={`rounded-xl p-3 text-center ${
                  history.validity.status === 'Active' ? 'bg-green-500/30' :
                  history.validity.status === 'Expiring Soon' ? 'bg-yellow-500/30' : 'bg-red-500/30'
                }`}>
                  <p className="text-blue-200 text-xs">Validity</p>
                  <p className="font-bold text-sm">{history.validity.status}</p>
                  <p className="text-xs opacity-80">{history.validity.daysLeft}d left</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card text-center">
              <CreditCard className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-extrabold text-green-700">{currency(history.fees.totalPaid)}</p>
              <p className="text-xs text-gray-500 mt-1">Total Fee Paid</p>
            </div>
            <div className="card text-center">
              <Hotel className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
              <p className="text-2xl font-extrabold text-indigo-700">{history.hostel ? `${history.hostel.roomNumber}/${history.hostel.bedNumber}` : '—'}</p>
              <p className="text-xs text-gray-500 mt-1">Hostel Room/Bed</p>
            </div>
            <div className="card text-center">
              <Utensils className="w-6 h-6 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-extrabold text-orange-700">{history.mess.totalMeals}</p>
              <p className="text-xs text-gray-500 mt-1">Total Meals</p>
            </div>
            <div className="card text-center">
              <BookOpen className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-extrabold text-purple-700">{history.library.totalIssued}</p>
              <p className="text-xs text-gray-500 mt-1">Books Issued</p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl overflow-x-auto">
            {tabs.map(t => {
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${tab === t.id ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
                  <Icon className="w-4 h-4" />{t.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          {tab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="font-bold text-lg mb-4">Personal Details</h3>
                <div className="space-y-3 text-sm">
                  {[
                    ['Mobile', history.student.mobile],
                    ['Parent Mobile', history.student.parentMobile],
                    ['Date of Birth', fmt(history.student.dob)],
                    ['Admission Date', fmt(history.student.admissionDate)],
                    ['Home Address', history.student.address],
                    ['Local Address', history.student.localAddress],
                  ].map(([label, val]) => val && (
                    <div key={label} className="flex justify-between border-b border-gray-50 pb-2">
                      <span className="text-gray-500">{label}</span>
                      <span className="font-medium text-gray-900 text-right max-w-xs">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <h3 className="font-bold text-lg mb-4">Goals & Education</h3>
                <div className="space-y-3 text-sm">
                  {[
                    ['Targeted Post', history.student.targetedPost],
                    ['Aim of Life', history.student.aimOfLife],
                    ['Hobbies', history.student.hobbies],
                    ['Qualify Exams', history.student.qualifyExams?.join(', ')],
                  ].map(([label, val]) => val && (
                    <div key={label} className="flex justify-between border-b border-gray-50 pb-2">
                      <span className="text-gray-500">{label}</span>
                      <span className="font-medium text-gray-900 text-right max-w-xs">{val}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Selected Facilities</h4>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(history.student.facilities || {}).filter(([,v]) => v).map(([k]) => (
                      <span key={k} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium capitalize">{k}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'fees' && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Fee Payment History</h3>
                <span className="text-xl font-extrabold text-green-700">{currency(history.fees.totalPaid)} total</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gray-200 text-gray-600">
                    <th className="text-left py-2 px-3">#</th>
                    <th className="text-left py-2 px-3">Date</th>
                    <th className="text-left py-2 px-3">Amount</th>
                    <th className="text-left py-2 px-3">Mode</th>
                    <th className="text-left py-2 px-3">Months</th>
                    <th className="text-left py-2 px-3">Remarks</th>
                  </tr></thead>
                  <tbody>
                    {history.fees.history.map((f, i) => (
                      <tr key={f._id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-400">{i + 1}</td>
                        <td className="py-2 px-3">{fmt(f.date)}</td>
                        <td className="py-2 px-3 font-bold text-green-700">{currency(f.amount)}</td>
                        <td className="py-2 px-3">{f.mode}</td>
                        <td className="py-2 px-3">{f.months}</td>
                        <td className="py-2 px-3 text-gray-500">{f.remarks}</td>
                      </tr>
                    ))}
                    {history.fees.history.length === 0 && (
                      <tr><td colSpan={6} className="text-center py-6 text-gray-400">No payments found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'hostel' && (
            <div className="card">
              <h3 className="font-bold text-lg mb-4">Hostel Allocation</h3>
              {history.hostel ? (
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                      ['Room Number', history.hostel.roomNumber],
                      ['Bed Number', history.hostel.bedNumber],
                      ['Room Type', history.hostel.roomType],
                      ['Center', history.hostel.center],
                    ].map(([label, val]) => (
                      <div key={label}>
                        <p className="text-xs text-gray-500">{label}</p>
                        <p className="text-2xl font-extrabold text-indigo-800 mt-1">{val}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 text-gray-400">
                  {history.student.facilities?.hostel ? '⏳ Hostel opted — Pending allocation by admin' : 'Hostel not opted'}
                </div>
              )}
            </div>
          )}

          {tab === 'mess' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="card text-center"><p className="text-xs text-gray-500">Total Meals</p><p className="text-3xl font-extrabold text-orange-600">{history.mess.totalMeals}</p></div>
                {Object.entries(history.mess.breakdown).map(([meal, count]) => (
                  <div key={meal} className="card text-center">
                    <p className="text-xs text-gray-500">{meal}</p>
                    <p className="text-3xl font-extrabold text-orange-500">{count}</p>
                  </div>
                ))}
              </div>
              <div className="card">
                <h3 className="font-bold text-lg mb-4">Recent Mess Usage</h3>
                {history.mess.recentLogs.length > 0 ? (
                  <div className="space-y-2">
                    {history.mess.recentLogs.map((d, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50">
                        <span className="text-sm text-gray-700">{fmt(d.date)}</span>
                        <div className="flex gap-1">
                          {d.meals.map((m, j) => (
                            <span key={j} className="text-xs px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full">{m}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center py-6 text-gray-400">{history.student.facilities?.mess ? 'No mess scans yet' : 'Mess not opted'}</p>
                )}
              </div>
            </div>
          )}

          {tab === 'library' && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Library History</h3>
                {history.library.totalFine > 0 && (
                  <span className="text-red-600 font-bold">Total Fine: {currency(history.library.totalFine)}</span>
                )}
              </div>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-200 text-gray-600">
                  <th className="text-left py-2 px-3">Book</th>
                  <th className="text-left py-2 px-3">Issue Date</th>
                  <th className="text-left py-2 px-3">Due Date</th>
                  <th className="text-left py-2 px-3">Return Date</th>
                  <th className="text-left py-2 px-3">Status</th>
                  <th className="text-left py-2 px-3">Fine</th>
                </tr></thead>
                <tbody>
                  {history.library.books.map(b => (
                    <tr key={b._id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-2 px-3"><p className="font-medium">{b.title}</p><p className="text-xs text-gray-400">{b.author}</p></td>
                      <td className="py-2 px-3">{fmt(b.issueDate)}</td>
                      <td className="py-2 px-3">{fmt(b.dueDate)}</td>
                      <td className="py-2 px-3">{fmt(b.returnDate)}</td>
                      <td className="py-2 px-3"><StatusBadge status={b.status} /></td>
                      <td className="py-2 px-3 text-red-600 font-medium">{b.fine > 0 ? currency(b.fine) : '—'}</td>
                    </tr>
                  ))}
                  {history.library.books.length === 0 && (
                    <tr><td colSpan={6} className="text-center py-6 text-gray-400">{history.student.facilities?.library ? 'No books issued yet' : 'Library not opted'}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'access' && (
            <div className="card">
              <h3 className="font-bold text-lg mb-4">Access Logs (Last 30)</h3>
              <div className="space-y-2">
                {history.accessLogs.map(log => (
                  <div key={log._id} className={`flex items-center justify-between p-3 rounded-xl border ${log.status === 'Granted' ? 'border-green-100 bg-green-50' : 'border-red-100 bg-red-50'}`}>
                    <div className="flex items-center gap-3">
                      {log.status === 'Granted' ? <CheckCircle className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-500" />}
                      <div>
                        <p className="font-medium text-sm text-gray-900">{log.facility}</p>
                        {log.reason && log.status === 'Denied' && <p className="text-xs text-red-500">{log.reason}</p>}
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={log.status} />
                      <p className="text-xs text-gray-400 mt-1">{fmtTime(log.time)}</p>
                    </div>
                  </div>
                ))}
                {history.accessLogs.length === 0 && (
                  <p className="text-center py-6 text-gray-400">No access logs found</p>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentHistoryPage;
