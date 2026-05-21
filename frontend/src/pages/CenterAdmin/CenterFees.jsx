import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, AlertCircle, Clock, Search, X, Printer, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { centerAdminAPI } from '../../api';
import toast from 'react-hot-toast';
import ReceiptPrint from '../../components/common/ReceiptPrint';

// ── Fee Collection Modal ──────────────────────────────────────────────────────
const CollectFeeModal = ({ centerId, student, onClose, onSuccess }) => {
  const [form, setForm] = useState({ studentId: student._id, amountPaid: '', paymentMode: 'Cash', monthsPaid: '1', remarks: '' });
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.amountPaid) { toast.error('Enter amount'); return; }
    setLoading(true);
    try {
      const { data } = await centerAdminAPI.collectFee(centerId, form);
      setReceipt(data.data);
      toast.success('Fee collected!');
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setLoading(false); }
  };

  if (receipt) return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl my-8">
        <div className="flex items-center justify-between border-b pb-4 mb-4 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-emerald-600" />
            <h2 className="font-bold text-gray-900 text-lg">Fee Collected Successfully</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>

        {/* Receipt Container */}
        <div className="overflow-y-auto max-h-[60vh] border p-2 bg-gray-50 rounded-xl print:border-0 print:p-0 print:bg-white print:max-h-none">
          <ReceiptPrint
            receiptNo={receipt.receiptNo}
            paymentDate={receipt.payment?.paymentDate || receipt.payment?.createdAt}
            studentName={student.fullName}
            prn={student.prn}
            applicationId={student.applicationId}
            mobile={student.mobile}
            course={student.course || 'Competitive Exams'}
            scholarshipStatus={student.scholarshipStatus}
            facilitiesOpted={[
              student.facilities?.hostel && '🏠 Hostel',
              student.facilities?.mess && '🍽️ Mess',
              student.facilities?.library && '📚 Library',
              student.facilities?.studyHall && '📖 Study Hall'
            ].filter(Boolean)}
            items={[
              {
                description: 'Study Room & General Center Admission Fee',
                period: `${receipt.payment?.monthsPaid} Month(s)`,
                rate: receipt.payment?.amountPaid / (receipt.payment?.monthsPaid || 1),
                fine: 0,
                total: receipt.payment?.amountPaid
              }
            ]}
            paymentMode={receipt.payment?.paymentMode}
            transactionId={receipt.payment?.transactionId}
            remarks={receipt.payment?.remarks}
            validityEnd={receipt.student?.validityEnd}
          />
        </div>

        <div className="flex gap-3 mt-5 print:hidden">
          <button onClick={() => window.print()} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-semibold hover:bg-gray-50">
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg text-white text-sm font-semibold" style={{ background: '#10b981' }}>Done</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="font-bold text-gray-900">Collect Fee</h2>
            <p className="text-sm text-gray-500">{student.fullName} — {student.prn}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Amount (₹) *</label>
              <input type="number" name="amountPaid" value={form.amountPaid} onChange={handle} required
                className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500" placeholder="Enter amount" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Months</label>
              <input type="number" name="monthsPaid" value={form.monthsPaid} onChange={handle} min="1" max="12"
                className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Payment Mode</label>
            <select name="paymentMode" value={form.paymentMode} onChange={handle}
              className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500 bg-white">
              {['Cash', 'UPI', 'Online', 'Card'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Remarks</label>
            <input name="remarks" value={form.remarks} onChange={handle}
              className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500" placeholder="Monthly fee, renewal etc." />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2.5 rounded-xl text-white font-semibold" style={{ background: '#10b981' }}>
            {loading ? 'Processing…' : 'Collect Fee & Generate Receipt'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Main Fee Page ─────────────────────────────────────────────────────────────
const CenterFees = () => {
  const { user } = useAuth();
  const centerId = user?.centerId;
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const fetchFeeStatus = () => {
    if (!centerId) return;
    const params = tab !== 'all' ? { status: tab } : {};
    centerAdminAPI.getFeeStatus(centerId, params)
      .then(r => setStudents(r.data?.data || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  const fetchHistory = () => {
    centerAdminAPI.getFeeHistory(centerId)
      .then(r => setHistory(r.data?.data || []))
      .catch(() => {});
  };

  useEffect(() => { fetchFeeStatus(); }, [centerId, tab]);

  const filtered = students.filter(s =>
    !search || s.fullName?.toLowerCase().includes(search.toLowerCase()) || s.applicationId?.includes(search) || s.prn?.includes(search)
  );

  const statusConfig = {
    Paid: { color: '#10b981', bg: '#d1fae5', icon: CheckCircle },
    'Due Soon': { color: '#f59e0b', bg: '#fef3c7', icon: Clock },
    Pending: { color: '#ef4444', bg: '#fee2e2', icon: AlertCircle },
  };

  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: '🔴 Pending' },
    { key: 'due', label: '🟡 Due Soon' },
    { key: 'paid', label: '🟢 Paid' },
  ];

  return (
    <div>
      {selected && <CollectFeeModal centerId={centerId} student={selected} onClose={() => setSelected(null)} onSuccess={fetchFeeStatus} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fee Management</h1>
          <p className="text-gray-500 text-sm mt-0.5">Monthly fee collection & tracking</p>
        </div>
        <button onClick={() => { setShowHistory(v => !v); if (!showHistory) fetchHistory(); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium hover:bg-gray-50">
          <TrendingUp className="w-4 h-4" /> {showHistory ? 'Hide' : 'View'} History
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.key ? 'text-white shadow-sm' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}
            style={tab === t.key ? { background: '#10b981' } : {}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, PRN, App ID…"
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-500 bg-white" />
      </div>

      {/* Fee Status Table */}
      {!showHistory && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: '#f0fdf4' }}>
                {['Student', 'PRN', 'Type', 'Validity', 'Days Left', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">No records found</td></tr>
              ) : filtered.map(s => {
                const cfg = statusConfig[s.feeStatus] || statusConfig.Pending;
                const Ic = cfg.icon;
                return (
                  <tr key={s._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{s.fullName}</p>
                      <p className="text-xs text-gray-400">{s.applicationId}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-emerald-600">{s.prn || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${s.scholarshipStatus === 'Scholarship' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                        {s.scholarshipStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{s.validityEnd ? new Date(s.validityEnd).toLocaleDateString() : '—'}</td>
                    <td className="px-4 py-3 text-sm font-medium" style={{ color: cfg.color }}>
                      {s.feeStatus === 'Pending' ? 'Expired' : `${s.daysLeft}d`}
                    </td>
                    <td className="px-4 py-3">
                      {s.isFree ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                          🎓 Free
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: cfg.bg, color: cfg.color }}>
                          <Ic className="w-3 h-3" /> {s.feeStatus}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {s.isFree ? (
                        <span className="text-xs text-purple-600 font-semibold italic">Free Period</span>
                      ) : (
                        <button onClick={() => setSelected(s)}
                          className="text-xs px-3 py-1.5 rounded-lg text-white font-medium hover:opacity-90 transition-all"
                          style={{ background: '#10b981' }}>
                          Collect
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* History Table */}
      {showHistory && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b"><h3 className="font-semibold text-gray-800">Payment History</h3></div>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: '#f0fdf4' }}>
                {['Receipt No', 'Student', 'Amount', 'Mode', 'Months', 'Date', 'Remarks'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {history.map(p => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.transactionId}</td>
                  <td className="px-4 py-3 font-medium">{p.studentId?.fullName}</td>
                  <td className="px-4 py-3 font-bold text-emerald-600">₹{p.amountPaid}</td>
                  <td className="px-4 py-3 text-gray-600">{p.paymentMode}</td>
                  <td className="px-4 py-3 text-gray-600">{p.monthsPaid}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{new Date(p.paymentDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-gray-500">{p.remarks}</td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No payment history yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CenterFees;
