import React, { useState, useEffect } from 'react';
import { CreditCard, AlertTriangle, CheckCircle, Clock, RefreshCw } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const FeesPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [renewForm, setRenewForm] = useState({ amountPaid: '', paymentMode: 'Cash', transactionRef: '' });

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchFeeStatus(); }, [statusFilter]);

  const fetchFeeStatus = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/fees/status?status=${statusFilter}`, { headers });
      setStudents(res.data.data || []);
    } catch (e) { toast.error('Failed to load fee data'); } finally { setLoading(false); }
  };

  const handleRenew = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/fees/renew`, { studentId: selectedStudent._id, ...renewForm, amountPaid: parseFloat(renewForm.amountPaid) }, { headers });
      toast.success('Fee renewed successfully!');
      setSelectedStudent(null);
      fetchFeeStatus();
    } catch (e) { toast.error(e.response?.data?.error || 'Renewal failed'); }
  };

  const sendReminders = async () => {
    try {
      const res = await axios.post(`${API}/fees/send-reminders`, {}, { headers });
      toast.success(res.data.message);
    } catch (e) { toast.error('Failed to send reminders'); }
  };

  const statusIcon = (s) => {
    if (s === 'Expired') return <AlertTriangle className="w-4 h-4 text-red-500" />;
    if (s === 'Expiring Soon') return <Clock className="w-4 h-4 text-yellow-500" />;
    return <CheckCircle className="w-4 h-4 text-green-500" />;
  };

  const statusBg = (s) => {
    if (s === 'Expired') return 'bg-red-100 text-red-700';
    if (s === 'Expiring Soon') return 'bg-yellow-100 text-yellow-700';
    return 'bg-green-100 text-green-700';
  };

  const expired = students.filter(s => s.feeStatus === 'Expired').length;
  const expiringSoon = students.filter(s => s.feeStatus === 'Expiring Soon').length;
  const active = students.filter(s => s.feeStatus === 'Active').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <CreditCard className="w-8 h-8 text-blue-600" /> Fee Management
          </h1>
          <p className="text-gray-500 mt-1">Track fee validity, renewals and payment history</p>
        </div>
        <button onClick={sendReminders} className="btn-secondary flex items-center gap-2">
          <RefreshCw className="w-4 h-4" /> Send Expiry Reminders
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card border-l-4 border-red-500">
          <p className="text-sm text-gray-600">Expired</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{expired}</p>
          <p className="text-xs text-gray-400 mt-1">Need immediate renewal</p>
        </div>
        <div className="card border-l-4 border-yellow-400">
          <p className="text-sm text-gray-600">Expiring Soon</p>
          <p className="text-3xl font-bold text-yellow-600 mt-1">{expiringSoon}</p>
          <p className="text-xs text-gray-400 mt-1">Within 7 days</p>
        </div>
        <div className="card border-l-4 border-green-500">
          <p className="text-sm text-gray-600">Active</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{active}</p>
          <p className="text-xs text-gray-400 mt-1">Valid access</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[['','All'],['expired','Expired'],['soon','Expiring Soon'],['active','Active']].map(([v, l]) => (
          <button key={v} onClick={() => setStatusFilter(v)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${statusFilter === v ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Student Fee Table */}
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              {['Student','RSC Number','Center','Valid Until','Days Left','Status','Action'].map(h => (
                <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map(s => (
              <tr key={s._id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4">
                  <p className="font-medium text-gray-900">{s.fullName}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${s.scholarshipStatus === 'Scholarship' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {s.scholarshipStatus}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono text-sm text-indigo-600">{s.applicationId}</td>
                <td className="py-3 px-4 text-sm text-gray-600">{s.centerId?.name || 'N/A'}</td>
                <td className="py-3 px-4 text-sm text-gray-600">{s.validityEnd ? new Date(s.validityEnd).toLocaleDateString() : 'N/A'}</td>
                <td className="py-3 px-4 text-sm font-medium">{s.daysLeft > 0 ? `${s.daysLeft}d` : '—'}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1">
                    {statusIcon(s.feeStatus)}
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBg(s.feeStatus)}`}>{s.feeStatus}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <button onClick={() => setSelectedStudent(s)} className="text-xs px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Renew</button>
                </td>
              </tr>
            ))}
            {students.length === 0 && !loading && (
              <tr><td colSpan={7} className="text-center py-8 text-gray-400">No students found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Renew Fee Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-1">Renew Fee</h2>
            <p className="text-gray-500 text-sm mb-4">{selectedStudent.fullName} — {selectedStudent.applicationId}</p>
            <form onSubmit={handleRenew} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paid (₹)</label>
                <input required type="number" value={renewForm.amountPaid} onChange={e => setRenewForm({...renewForm, amountPaid: e.target.value})} className="input w-full" placeholder="e.g. 2500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
                <select value={renewForm.paymentMode} onChange={e => setRenewForm({...renewForm, paymentMode: e.target.value})} className="input w-full">
                  {['Cash','Online','UPI','Cheque'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Ref (Optional)</label>
                <input value={renewForm.transactionRef} onChange={e => setRenewForm({...renewForm, transactionRef: e.target.value})} className="input w-full" placeholder="UPI/Cheque ID" />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">Confirm Renewal</button>
                <button type="button" onClick={() => setSelectedStudent(null)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeesPage;
