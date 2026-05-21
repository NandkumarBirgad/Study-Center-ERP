import React, { useState, useEffect } from 'react';
import {
  Hotel, PlusCircle, Bed, UserMinus, X,
  CreditCard, RefreshCw, CheckCircle, AlertCircle, Printer, TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { centerAdminAPI } from '../../api';
import toast from 'react-hot-toast';

const MODES = ['Cash', 'UPI', 'Online', 'Card'];
const TABS = [
  { k: 'rooms',  l: '🏠 Rooms' },
  { k: 'fees',   l: '💰 Hostel Fees' },
  { k: 'history',l: '📋 History' },
  { k: 'logs',   l: '📟 Scan Logs' },
];

// ── Add Room Modal ────────────────────────────────────────────────────────────
const AddRoomModal = ({ centerId, onClose, onSuccess }) => {
  const [form, setForm] = useState({ roomNumber: '', roomType: 'Boys', totalBeds: '2' });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await centerAdminAPI.addRoom(centerId, form);
      toast.success('Room added!');
      onSuccess();
      onClose();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-gray-900">Add Hostel Room</h2>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div>
            <label className="input-label">Room Number *</label>
            <input value={form.roomNumber} onChange={e => setForm(f => ({ ...f, roomNumber: e.target.value }))} required
              className="input" placeholder="e.g. R-101" />
          </div>
          <div>
            <label className="input-label">Room Type</label>
            <select value={form.roomType} onChange={e => setForm(f => ({ ...f, roomType: e.target.value }))} className="input">
              <option>Boys</option><option>Girls</option>
            </select>
          </div>
          <div>
            <label className="input-label">Total Beds</label>
            <input type="number" min="1" max="10" value={form.totalBeds}
              onChange={e => setForm(f => ({ ...f, totalBeds: e.target.value }))} className="input" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? 'Adding…' : 'Add Room'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Allocate Modal ────────────────────────────────────────────────────────────
const AllocateModal = ({ centerId, rooms, onClose, onSuccess }) => {
  const [form, setForm] = useState({ roomId: '', studentId: '', bedNumber: '' });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    centerAdminAPI.getStudents(centerId)
      .then(r => setStudents(r.data?.data || []))
      .catch(() => {});
  }, [centerId]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await centerAdminAPI.allocateBed(centerId, form);
      toast.success('Bed allocated!');
      onSuccess();
      onClose();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-gray-900">Allocate Bed</h2>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div>
            <label className="input-label">Select Room *</label>
            <select value={form.roomId} onChange={e => setForm(f => ({ ...f, roomId: e.target.value }))} required className="input">
              <option value="">-- Select Room --</option>
              {rooms.filter(r => r.occupiedBeds < r.totalBeds).map(r => (
                <option key={r._id} value={r._id}>{r.roomNumber} ({r.roomType}) — {r.totalBeds - r.occupiedBeds} free</option>
              ))}
            </select>
          </div>
          <div>
            <label className="input-label">Select Student *</label>
            <select value={form.studentId} onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} required className="input">
              <option value="">-- Select Student --</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.fullName} ({s.applicationId})</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Bed Number (optional)</label>
            <input value={form.bedNumber} onChange={e => setForm(f => ({ ...f, bedNumber: e.target.value }))}
              className="input" placeholder="e.g. B1 (auto if blank)" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? 'Allocating…' : 'Allocate Bed'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Collect Fee Modal ─────────────────────────────────────────────────────────
const CollectFeeModal = ({ centerId, student, onClose, onSuccess }) => {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [form, setForm] = useState({
    studentId: student.studentId,
    amountPaid: '',
    paymentMode: 'Cash',
    forMonth: currentMonth,
    fine: '0',
    isAdvance: false,
    remarks: '',
  });
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.amountPaid) { toast.error('Enter amount'); return; }
    setLoading(true);
    try {
      const { data } = await centerAdminAPI.collectHostelFeeNew(centerId, form);
      setReceipt(data.data);
      toast.success('Fee collected!');
      onSuccess();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  if (receipt) return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl my-8">
        <div className="flex items-center justify-between border-b pb-4 mb-4 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-violet-600" />
            <h2 className="font-bold text-gray-900 text-lg">Hostel Fee Collected Successfully</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>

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
            facilitiesOpted={['🏠 Hostel']}
            items={[
              {
                description: `Hostel Accommodation Fee (Room ${student.roomNumber}, Bed ${student.bedNumber})`,
                period: receipt.payment?.forMonth,
                rate: receipt.payment?.amountPaid,
                fine: receipt.payment?.fine || 0,
                total: (Number(receipt.payment?.amountPaid) || 0) + (Number(receipt.payment?.fine) || 0)
              }
            ]}
            paymentMode={receipt.payment?.paymentMode}
            transactionId={receipt.payment?.transactionId}
            remarks={receipt.payment?.remarks}
          />
        </div>

        <div className="flex gap-3 mt-5 print:hidden">
          <button onClick={() => window.print()} className="btn-secondary flex-1">
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <button onClick={onClose} className="btn-primary flex-1 justify-center">Done</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="font-bold text-gray-900">Collect Hostel Fee</h2>
            <p className="text-xs text-gray-500">{student.fullName} · Room {student.roomNumber} · Bed {student.bedNumber}</p>
          </div>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Amount (₹) *</label>
              <input type="number" value={form.amountPaid} onChange={e => setForm(f => ({ ...f, amountPaid: e.target.value }))}
                className="input" placeholder="e.g. 3000" required />
            </div>
            <div>
              <label className="input-label">Fine (₹)</label>
              <input type="number" value={form.fine} onChange={e => setForm(f => ({ ...f, fine: e.target.value }))} className="input" />
            </div>
          </div>
          <div>
            <label className="input-label">For Month</label>
            <input type="month" value={form.forMonth} onChange={e => setForm(f => ({ ...f, forMonth: e.target.value }))} className="input" />
          </div>
          <div>
            <label className="input-label">Payment Mode</label>
            <select value={form.paymentMode} onChange={e => setForm(f => ({ ...f, paymentMode: e.target.value }))} className="input">
              {MODES.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
            <input type="checkbox" checked={form.isAdvance} onChange={e => setForm(f => ({ ...f, isAdvance: e.target.checked }))} />
            Advance Payment
          </label>
          <div>
            <label className="input-label">Remarks</label>
            <input value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} className="input" placeholder="Optional" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? 'Processing…' : 'Collect & Generate Receipt'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Main Hostel Page ──────────────────────────────────────────────────────────
const CenterHostel = () => {
  const { user } = useAuth();
  const centerId = user?.centerId;

  const [tab, setTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [feeStatus, setFeeStatus] = useState([]);
  const [history, setHistory] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddRoom, setShowAddRoom] = useState(false);
  const [showAllocate, setShowAllocate] = useState(false);
  const [collectStudent, setCollectStudent] = useState(null);
  const [filterType, setFilterType] = useState('All');

  const fetchRooms = () => {
    if (!centerId) return;
    centerAdminAPI.getRooms(centerId)
      .then(r => setRooms(r.data?.data || []))
      .catch(() => toast.error('Failed to load rooms'))
      .finally(() => setLoading(false));
  };

  const fetchFeeStatus = () => {
    setLoading(true);
    centerAdminAPI.getHostelFeeStatus(centerId)
      .then(r => setFeeStatus(r.data?.data || []))
      .catch(() => toast.error('Failed to load fee status'))
      .finally(() => setLoading(false));
  };

  const fetchHistory = () => {
    setLoading(true);
    centerAdminAPI.getHostelFeeHistory(centerId)
      .then(r => setHistory(r.data?.data || []))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false));
  };

  const fetchLogs = () => {
    setLoading(true);
    centerAdminAPI.getAccessLogs({ centerId, facilityType: 'Hostel' })
      .then(r => setLogs(r.data?.data || []))
      .catch(() => toast.error('Failed to load access logs'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!centerId) return;
    if (tab === 'rooms') fetchRooms();
    else if (tab === 'fees') fetchFeeStatus();
    else if (tab === 'history') fetchHistory();
    else if (tab === 'logs') fetchLogs();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centerId, tab]);

  const handleCheckout = async (studentId) => {
    if (!window.confirm('Checkout student from hostel?')) return;
    try {
      await centerAdminAPI.deallocateBed(centerId, { studentId });
      toast.success('Student checked out');
      fetchRooms();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const filtered = filterType === 'All' ? rooms : rooms.filter(r => r.roomType === filterType);
  const totalBeds = rooms.reduce((s, r) => s + r.totalBeds, 0);
  const occupied  = rooms.reduce((s, r) => s + r.occupiedBeds, 0);
  const pendingCount = feeStatus.filter(f => !f.isPaid).length;

  return (
    <div className="space-y-5">
      {showAddRoom  && <AddRoomModal centerId={centerId} onClose={() => setShowAddRoom(false)} onSuccess={fetchRooms} />}
      {showAllocate && <AllocateModal centerId={centerId} rooms={rooms} onClose={() => setShowAllocate(false)} onSuccess={fetchRooms} />}
      {collectStudent && <CollectFeeModal centerId={centerId} student={collectStudent} onClose={() => setCollectStudent(null)} onSuccess={fetchFeeStatus} />}

      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Hostel Management</h1>
          <p className="page-subtitle">{occupied}/{totalBeds} beds occupied</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowAllocate(true)} className="btn-secondary">
            <Bed className="w-4 h-4" /> Allocate Bed
          </button>
          <button onClick={() => setShowAddRoom(true)} className="btn-primary">
            <PlusCircle className="w-4 h-4" /> Add Room
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Beds',  value: totalBeds,            color: '#6366f1' },
          { label: 'Occupied',    value: occupied,             color: '#ef4444' },
          { label: 'Available',   value: totalBeds - occupied, color: '#10b981' },
          { label: 'Fee Pending', value: pendingCount,         color: '#f59e0b' },
        ].map(c => (
          <div key={c.label} className="card text-center">
            <p className="text-3xl font-bold" style={{ color: c.color }}>{c.value}</p>
            <p className="text-sm text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map(t => (
          <button key={t.k} onClick={() => setTab(t.k)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.k ? 'bg-violet-600 text-white shadow-sm' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>
            {t.l}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* ── ROOMS TAB ── */}
      {!loading && tab === 'rooms' && (
        <>
          <div className="flex gap-2">
            {['All', 'Boys', 'Girls'].map(t => (
              <button key={t} onClick={() => setFilterType(t)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filterType === t ? 'bg-violet-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>
                {t}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Hotel className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p>No rooms added yet. Click "Add Room" to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(room => {
                const fillPct = room.totalBeds > 0 ? (room.occupiedBeds / room.totalBeds) * 100 : 0;
                const isFull = room.occupiedBeds >= room.totalBeds;
                return (
                  <div key={room._id} className="card">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">Room {room.roomNumber}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${room.roomType === 'Boys' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                          {room.roomType}
                        </span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-lg font-medium ${isFull ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {isFull ? 'Full' : `${room.totalBeds - room.occupiedBeds} free`}
                      </span>
                    </div>

                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>{room.occupiedBeds} occupied</span>
                        <span>{room.totalBeds} total</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${fillPct}%`, background: isFull ? '#ef4444' : '#10b981' }} />
                      </div>
                    </div>

                    {room.allocations?.length > 0 && (
                      <div className="space-y-2 mt-3 border-t pt-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Students</p>
                        {room.allocations.map((a, i) => (
                          <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                            <div>
                              <p className="text-xs font-medium text-gray-700">{a.studentId?.fullName || 'Student'}</p>
                              <p className="text-xs text-gray-400">Bed: {a.bedNumber}</p>
                            </div>
                            <button onClick={() => handleCheckout(a.studentId?._id)} title="Check out"
                              className="p-1 rounded text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors">
                              <UserMinus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ── FEES TAB ── */}
      {!loading && tab === 'fees' && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">
              Current month fee status ·{' '}
              <span className="font-semibold text-red-500">{feeStatus.filter(f => !f.isPaid && !f.isFree).length} pending</span>
              {' '}·{' '}
              <span className="font-semibold text-violet-500">{feeStatus.filter(f => f.isFree).length} scholarship (free)</span>
            </p>
            <button onClick={fetchFeeStatus} className="btn-secondary text-xs"><RefreshCw className="w-3.5 h-3.5" /></button>
          </div>
          <div className="table-container">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  {['Student', 'PRN', 'Type', 'Room/Bed', 'Start Date', 'End Date', 'Total Paid', 'Status', 'Action'].map(h => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {feeStatus.length === 0 ? (
                  <tr><td colSpan={9} className="table-cell text-center py-10 text-gray-400">
                    <Hotel className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No allocated students
                  </td></tr>
                ) : feeStatus.map((f, i) => (
                  <tr key={i} className={`table-row ${f.isFree ? 'bg-violet-50/40' : ''}`}>
                    <td className="table-cell">
                      <div className="font-medium text-gray-900">{f.fullName}</div>
                      {f.isScholarship && (
                        <span className="text-xs bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded-full font-medium">🎓 Scholarship</span>
                      )}
                    </td>
                    <td className="table-cell font-mono text-xs text-violet-600">{f.prn}</td>
                    <td className="table-cell">
                      <span className={`badge ${f.roomType === 'Boys' ? 'badge-blue' : 'badge-red'}`}>{f.roomType}</span>
                    </td>
                    <td className="table-cell">
                      <div className="font-medium">{f.roomNumber}</div>
                      <div className="text-xs text-gray-400">Bed: {f.bedNumber}</div>
                    </td>
                    <td className="table-cell text-xs text-gray-600">
                      {f.startDate ? new Date(f.startDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="table-cell text-xs">
                      {f.isFree ? (
                        <div>
                          <div className="text-violet-600 font-medium">Free till</div>
                          <div className="text-violet-700 font-semibold">{new Date(f.freeUntil).toLocaleDateString()}</div>
                        </div>
                      ) : (
                        <span className="text-gray-600">{f.endDate ? new Date(f.endDate).toLocaleDateString() : '—'}</span>
                      )}
                    </td>
                    <td className="table-cell font-semibold text-emerald-600">₹{(f.totalPaid || 0).toLocaleString()}</td>
                    <td className="table-cell">
                      {f.isFree ? (
                        <span className="badge" style={{ background: '#ede9fe', color: '#7c3aed' }}>🎓 Free</span>
                      ) : f.isPaid ? (
                        <span className="badge badge-green"><CheckCircle className="w-3 h-3" /> Paid</span>
                      ) : (
                        <span className="badge badge-red"><AlertCircle className="w-3 h-3" /> Pending</span>
                      )}
                    </td>
                    <td className="table-cell">
                      {!f.isFree && (
                        <button onClick={() => setCollectStudent(f)} className="btn-primary text-xs py-1">Collect</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── HISTORY TAB ── */}
      {!loading && tab === 'history' && (
        <div className="table-container">
          <table className="w-full text-sm">
            <thead>
              <tr>
                {['Receipt No', 'Student', 'Amount', 'Fine', 'Mode', 'Month', 'Advance', 'Date'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr><td colSpan={8} className="table-cell text-center py-10 text-gray-400">No payment history</td></tr>
              ) : history.map(p => (
                <tr key={p._id} className="table-row">
                  <td className="table-cell font-mono text-xs text-violet-600">{p.receiptNo}</td>
                  <td className="table-cell font-medium">{p.studentId?.fullName}</td>
                  <td className="table-cell font-bold text-emerald-600">₹{p.amountPaid.toLocaleString()}</td>
                  <td className="table-cell text-red-500">₹{p.fine || 0}</td>
                  <td className="table-cell">{p.paymentMode}</td>
                  <td className="table-cell">{p.forMonth}</td>
                  <td className="table-cell">
                    {p.isAdvance && <span className="badge badge-blue">Advance</span>}
                  </td>
                  <td className="table-cell text-xs text-gray-500">{new Date(p.paymentDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── SCAN LOGS TAB ── */}
      {!loading && tab === 'logs' && (
        <div className="table-container">
          <table className="w-full text-sm">
            <thead>
              <tr>
                {['Date & Time', 'Student Name', 'PRN', 'RFID Card No', 'Status', 'Reason'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan={6} className="table-cell text-center py-10 text-gray-400">No RFID access logs found</td></tr>
              ) : logs.map(log => (
                <tr key={log._id} className="table-row">
                  <td className="table-cell text-xs text-gray-500 font-mono">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="table-cell font-medium text-gray-900">{log.studentId?.fullName || 'Unknown Student'}</td>
                  <td className="table-cell font-mono text-xs text-violet-600">{log.studentId?.prn || log.studentId?.applicationId || '—'}</td>
                  <td className="table-cell font-mono text-xs text-gray-600">{log.studentId?.rfidCardNo || '—'}</td>
                  <td className="table-cell">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      log.status === 'Granted' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {log.status === 'Granted' ? '✅ Granted' : '❌ Denied'}
                    </span>
                  </td>
                  <td className="table-cell text-xs font-medium text-gray-600">
                    {log.reason || 'Valid Scan'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CenterHostel;
