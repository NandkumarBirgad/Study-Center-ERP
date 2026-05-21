import React, { useState, useEffect } from 'react';
import { Book, Plus, Search, RotateCcw, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const LibraryPage = () => {
  const [tab, setTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showAddBook, setShowAddBook] = useState(false);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', category: 'General', language: 'Marathi', totalCopies: 1, shelfLocation: '' });
  const [issueForm, setIssueForm] = useState({ bookId: '', studentId: '' });

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (tab === 'books') fetchBooks();
    else fetchIssued();
  }, [tab, statusFilter]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/library/books?search=${search}`, { headers });
      setBooks(res.data.data || []);
    } catch (e) { toast.error('Failed to load books'); }
    finally { setLoading(false); }
  };

  const fetchIssued = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/library/issued?status=${statusFilter}`, { headers });
      setIssuedBooks(res.data.data || []);
    } catch (e) { toast.error('Failed to load issued books'); }
    finally { setLoading(false); }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/library/books`, newBook, { headers });
      toast.success('Book added successfully!');
      setShowAddBook(false);
      setNewBook({ title: '', author: '', isbn: '', category: 'General', language: 'Marathi', totalCopies: 1, shelfLocation: '' });
      fetchBooks();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to add book'); }
  };

  const handleIssue = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/library/issue`, issueForm, { headers });
      toast.success('Book issued successfully!');
      setShowIssueForm(false);
      setIssueForm({ bookId: '', studentId: '' });
      fetchBooks();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to issue book'); }
  };

  const handleReturn = async (id) => {
    if (!window.confirm('Mark this book as returned?')) return;
    try {
      const res = await axios.put(`${API}/library/return/${id}`, {}, { headers });
      toast.success(res.data.message);
      fetchIssued();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to return book'); }
  };

  const statusColor = (s) => {
    if (s === 'Returned') return 'bg-green-100 text-green-700';
    if (s === 'Overdue') return 'bg-red-100 text-red-700';
    return 'bg-blue-100 text-blue-700';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Book className="w-8 h-8 text-indigo-600" /> Library Management
          </h1>
          <p className="text-gray-500 mt-1">Manage books, issue & return records</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowIssueForm(true)} className="btn-secondary flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Issue Book
          </button>
          <button onClick={() => setShowAddBook(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Book
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {['books', 'issued'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-md font-medium capitalize transition-all ${tab === t ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'books' ? 'Book Inventory' : 'Issued / Returned'}
          </button>
        ))}
      </div>

      {tab === 'books' && (
        <>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchBooks()}
                placeholder="Search books by title..." className="input pl-9 w-full" />
            </div>
            <button onClick={fetchBooks} className="btn-primary">Search</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map(book => (
              <div key={book._id} className="card hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-lg leading-tight">{book.title}</h3>
                    <p className="text-gray-500 text-sm mt-1">by {book.author}</p>
                  </div>
                  <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium ml-2 shrink-0">{book.category}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="text-gray-500 text-xs">Total</p>
                    <p className="font-bold text-gray-900">{book.totalCopies}</p>
                  </div>
                  <div className={`rounded-lg p-2 ${book.availableCopies > 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                    <p className="text-gray-500 text-xs">Available</p>
                    <p className={`font-bold ${book.availableCopies > 0 ? 'text-green-700' : 'text-red-700'}`}>{book.availableCopies}</p>
                  </div>
                </div>
                {book.shelfLocation && <p className="text-xs text-gray-400 mt-2">Shelf: {book.shelfLocation}</p>}
              </div>
            ))}
            {books.length === 0 && !loading && (
              <div className="col-span-3 text-center py-12 text-gray-400">No books found. Add your first book!</div>
            )}
          </div>
        </>
      )}

      {tab === 'issued' && (
        <>
          <div className="flex gap-2">
            {['', 'Issued', 'Overdue', 'Returned'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${statusFilter === s ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                {s || 'All'}
              </button>
            ))}
          </div>

          <div className="card overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Book</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Student</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Issue Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Due Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Fine</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {issuedBooks.map(r => (
                  <tr key={r._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <p className="font-medium text-gray-900">{r.bookId?.title}</p>
                      <p className="text-xs text-gray-500">{r.bookId?.author}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-gray-900">{r.studentId?.fullName}</p>
                      <p className="text-xs text-gray-500">{r.studentId?.applicationId}</p>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{new Date(r.issueDate).toLocaleDateString()}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{new Date(r.dueDate).toLocaleDateString()}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${statusColor(r.status)}`}>{r.status}</span>
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-red-600">{r.fine > 0 ? `₹${r.fine}` : '-'}</td>
                    <td className="py-3 px-4">
                      {r.status !== 'Returned' && (
                        <button onClick={() => handleReturn(r._id)} className="text-xs px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700">Return</button>
                      )}
                    </td>
                  </tr>
                ))}
                {issuedBooks.length === 0 && !loading && (
                  <tr><td colSpan={7} className="text-center py-8 text-gray-400">No records found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Add Book Modal */}
      {showAddBook && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add New Book</h2>
            <form onSubmit={handleAddBook} className="space-y-4">
              <input required placeholder="Book Title" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} className="input w-full" />
              <input required placeholder="Author Name" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} className="input w-full" />
              <input placeholder="ISBN (Optional)" value={newBook.isbn} onChange={e => setNewBook({...newBook, isbn: e.target.value})} className="input w-full" />
              <div className="grid grid-cols-2 gap-3">
                <select value={newBook.category} onChange={e => setNewBook({...newBook, category: e.target.value})} className="input">
                  {['Science','Arts','Commerce','Competitive','Reference','General'].map(c => <option key={c}>{c}</option>)}
                </select>
                <input type="number" min="1" placeholder="Copies" value={newBook.totalCopies} onChange={e => setNewBook({...newBook, totalCopies: parseInt(e.target.value)})} className="input" />
              </div>
              <input placeholder="Shelf Location (e.g. A-12)" value={newBook.shelfLocation} onChange={e => setNewBook({...newBook, shelfLocation: e.target.value})} className="input w-full" />
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">Add Book</button>
                <button type="button" onClick={() => setShowAddBook(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Issue Book Modal */}
      {showIssueForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Issue Book to Student</h2>
            <form onSubmit={handleIssue} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Book ID (MongoDB _id)</label>
                <input required placeholder="Paste Book ID" value={issueForm.bookId} onChange={e => setIssueForm({...issueForm, bookId: e.target.value})} className="input w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student ID (MongoDB _id)</label>
                <input required placeholder="Paste Student ID" value={issueForm.studentId} onChange={e => setIssueForm({...issueForm, studentId: e.target.value})} className="input w-full" />
              </div>
              <p className="text-xs text-gray-500">Due date will be set to 14 days from today automatically.</p>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">Issue Book</button>
                <button type="button" onClick={() => setShowIssueForm(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibraryPage;
