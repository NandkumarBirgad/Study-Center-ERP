import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, ArrowDownLeft, ArrowUpRight, AlertTriangle, X, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { centerAdminAPI } from '../../api';
import toast from 'react-hot-toast';

// ── Add Book Modal ────────────────────────────────────────────────────────────
const AddBookModal = ({ centerId, onClose, onSuccess }) => {
  const [form, setForm] = useState({ title: '', author: '', isbn: '', category: 'General', language: 'Marathi', totalCopies: '1', shelfLocation: '' });
  const [loading, setLoading] = useState(false);
  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await centerAdminAPI.addBook(centerId, form);
      toast.success('Book added!');
      onSuccess(); onClose();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-gray-900">Add New Book</h2>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Title *</label>
              <input name="title" value={form.title} onChange={handle} required
                className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500" placeholder="Book title" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Author *</label>
              <input name="author" value={form.author} onChange={handle} required
                className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">ISBN</label>
              <input name="isbn" value={form.isbn} onChange={handle}
                className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
              <select name="category" value={form.category} onChange={handle}
                className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500 bg-white">
                {['Science', 'Arts', 'Commerce', 'Competitive', 'Reference', 'General'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Language</label>
              <select name="language" value={form.language} onChange={handle}
                className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500 bg-white">
                {['Marathi', 'Hindi', 'English'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Copies</label>
              <input type="number" name="totalCopies" min="1" value={form.totalCopies} onChange={handle}
                className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Shelf Location</label>
              <input name="shelfLocation" value={form.shelfLocation} onChange={handle}
                className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500" placeholder="A-3, Row 2…" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl text-white font-semibold mt-2" style={{ background: '#10b981' }}>
            {loading ? 'Adding…' : 'Add Book'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Issue Book Modal ──────────────────────────────────────────────────────────
const IssueModal = ({ centerId, books, onClose, onSuccess }) => {
  const [form, setForm] = useState({ bookId: '', studentId: '' });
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
      await centerAdminAPI.issueBook(centerId, form);
      toast.success('Book issued!');
      onSuccess(); onClose();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-gray-900">Issue Book</h2>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Select Book *</label>
            <select value={form.bookId} onChange={e => setForm(f => ({ ...f, bookId: e.target.value }))} required
              className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500 bg-white">
              <option value="">-- Select Book --</option>
              {books.filter(b => b.availableCopies > 0).map(b => (
                <option key={b._id} value={b._id}>{b.title} by {b.author} ({b.availableCopies} left)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Select Student *</label>
            <select value={form.studentId} onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} required
              className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500 bg-white">
              <option value="">-- Select Student --</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.fullName} ({s.applicationId})</option>)}
            </select>
          </div>
          <p className="text-xs text-gray-400">Due date: 14 days from today</p>
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl text-white font-semibold" style={{ background: '#10b981' }}>
            {loading ? 'Issuing…' : 'Issue Book'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Main Library Page ─────────────────────────────────────────────────────────
const CenterLibrary = () => {
  const { user } = useAuth();
  const centerId = user?.centerId;
  const [tab, setTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [issued, setIssued] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showIssue, setShowIssue] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchBooks = () => {
    const params = {};
    if (search) params.search = search;
    if (filterCategory) params.category = filterCategory;
    centerAdminAPI.getBooks(centerId, params)
      .then(r => setBooks(r.data?.data || []))
      .catch(() => toast.error('Failed'))
      .finally(() => setLoading(false));
  };

  const fetchIssued = () => {
    const params = filterStatus ? { status: filterStatus } : {};
    centerAdminAPI.getIssuedBooks(centerId, params)
      .then(r => setIssued(r.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const fetchLogs = () => {
    setLoading(true);
    centerAdminAPI.getAccessLogs({ centerId, facilityType: 'Library' })
      .then(r => setLogs(r.data?.data || []))
      .catch(() => toast.error('Failed to load access logs'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!centerId) return;
    if (tab === 'books') fetchBooks();
    else if (tab === 'issued') fetchIssued();
    else if (tab === 'logs') fetchLogs();
  }, [centerId, tab, search, filterCategory, filterStatus]);

  const handleReturn = async (id) => {
    try {
      const { data } = await centerAdminAPI.returnBook(centerId, id);
      toast.success(data.message);
      fetchIssued();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handlePayFine = async (id) => {
    try {
      await centerAdminAPI.payFine(centerId, id);
      toast.success('Fine cleared!');
      fetchIssued();
    } catch (err) { toast.error('Failed'); }
  };

  const statusColors = { Issued: '#6366f1', Returned: '#10b981', Overdue: '#ef4444' };

  return (
    <div>
      {showAdd && <AddBookModal centerId={centerId} onClose={() => setShowAdd(false)} onSuccess={fetchBooks} />}
      {showIssue && <IssueModal centerId={centerId} books={books} onClose={() => setShowIssue(false)} onSuccess={fetchIssued} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Library Management</h1>
          <p className="text-gray-500 text-sm mt-0.5">{books.length} books in catalog</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setShowIssue(true); if (books.length === 0) fetchBooks(); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold"
            style={{ background: '#6366f1' }}>
            <ArrowDownLeft className="w-4 h-4" /> Issue Book
          </button>
          <button onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold"
            style={{ background: '#10b981' }}>
            <Plus className="w-4 h-4" /> Add Book
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border text-center">
          <p className="text-2xl font-bold text-gray-900">{books.length}</p>
          <p className="text-xs text-gray-500 mt-1">Total Titles</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border text-center">
          <p className="text-2xl font-bold" style={{ color: '#6366f1' }}>{issued.filter(i => i.status === 'Issued').length}</p>
          <p className="text-xs text-gray-500 mt-1">Currently Issued</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border text-center">
          <p className="text-2xl font-bold" style={{ color: '#ef4444' }}>{issued.filter(i => i.status === 'Overdue').length}</p>
          <p className="text-xs text-gray-500 mt-1">Overdue Books</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {[
          { key: 'books', label: '📚 Book Catalog' },
          { key: 'issued', label: '📋 Issue / Return' },
          { key: 'logs', label: '📟 Scan Logs' }
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === t.key ? 'text-white' : 'bg-white border text-gray-600'}`}
            style={tab === t.key ? { background: '#10b981' } : {}}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'books' && (
        <>
          {/* Filters */}
          <div className="flex gap-3 mb-4 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title or author…"
                className="w-full pl-9 pr-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500" />
            </div>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}
              className="px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-emerald-500 bg-white">
              <option value="">All Categories</option>
              {['Science', 'Arts', 'Commerce', 'Competitive', 'Reference', 'General'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? <p className="col-span-3 text-center py-8 text-gray-400">Loading…</p>
              : books.length === 0 ? (
                <div className="col-span-3 text-center py-12 text-gray-400">
                  <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p>No books yet. Add your first book!</p>
                </div>
              ) : books.map(b => (
                <div key={b._id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 pr-2">
                      <h3 className="font-semibold text-gray-900 text-sm leading-snug">{b.title}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">by {b.author}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 flex-shrink-0">{b.category}</span>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex gap-2 text-xs text-gray-500">
                      <span>📚 {b.totalCopies} total</span>
                      <span>•</span>
                      <span style={{ color: b.availableCopies > 0 ? '#10b981' : '#ef4444' }}>
                        {b.availableCopies} available
                      </span>
                    </div>
                    {b.shelfLocation && <span className="text-xs text-gray-400">📍 {b.shelfLocation}</span>}
                  </div>
                  {b.availableCopies === 0 && (
                    <div className="mt-2 text-xs px-2 py-1 rounded-lg bg-red-50 text-red-600 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> All copies issued
                    </div>
                  )}
                </div>
              ))}
          </div>
        </>
      )}

      {tab === 'issued' && (
        <>
          <div className="flex gap-2 mb-4">
            {['', 'Issued', 'Overdue', 'Returned'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filterStatus === s ? 'text-white' : 'bg-white border text-gray-600'}`}
                style={filterStatus === s ? { background: s === 'Overdue' ? '#ef4444' : s === 'Returned' ? '#10b981' : '#6366f1' } : {}}>
                {s || 'All'}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#f0fdf4' }}>
                  {['Book', 'Student', 'Issued', 'Due Date', 'Status', 'Fine', 'Action'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {issued.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-gray-400">No records found</td></tr>
                ) : issued.map(r => (
                  <tr key={r._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{r.bookId?.title}</p>
                      <p className="text-xs text-gray-400">{r.bookId?.author}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{r.studentId?.fullName}</p>
                      <p className="text-xs text-gray-400">{r.studentId?.prn || r.studentId?.applicationId}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{new Date(r.issueDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: r.status === 'Overdue' ? '#ef4444' : '#374151' }}>
                      {new Date(r.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ background: `${statusColors[r.status]}20`, color: statusColors[r.status] }}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {r.fine > 0 ? (
                        <span className="text-red-600 font-bold text-xs">₹{r.fine}</span>
                      ) : <span className="text-gray-400 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {r.status !== 'Returned' && (
                          <button onClick={() => handleReturn(r._id)}
                            className="text-xs px-2 py-1 rounded-lg text-white font-medium"
                            style={{ background: '#6366f1' }}>
                            Return
                          </button>
                        )}
                        {r.fine > 0 && (
                          <button onClick={() => handlePayFine(r._id)}
                            className="text-xs px-2 py-1 rounded-lg text-white font-medium"
                            style={{ background: '#ef4444' }}>
                            Clear Fine
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'logs' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: '#f0fdf4' }}>
                {['Date & Time', 'Student Name', 'PRN', 'RFID Card No', 'Status', 'Reason'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {logs.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">No RFID access logs found</td></tr>
              ) : logs.map(log => (
                <tr key={log._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-xs text-gray-500 font-mono">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{log.studentId?.fullName || 'Unknown Student'}</td>
                  <td className="px-4 py-3 font-mono text-xs text-emerald-600">{log.studentId?.prn || log.studentId?.applicationId || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-600">{log.studentId?.rfidCardNo || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      log.status === 'Granted' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {log.status === 'Granted' ? '✅ Granted' : '❌ Denied'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-gray-600">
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

export default CenterLibrary;
