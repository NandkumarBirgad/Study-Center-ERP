import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Upload, Search, Users } from 'lucide-react';
import StudentCard from '../../components/cards/StudentCard';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadSpinner';
import StudentForm from '../../components/forms/StudentForm';
import { studentAPI, centerAPI } from '../../api';
import toast from 'react-hot-toast';

const StudentsList = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCenter, setFilterCenter] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [s, c] = await Promise.all([studentAPI.getAll(), centerAPI.getAll()]);
      setStudents(s?.data?.students || s?.data?.data?.students || s?.data?.data || []);
      setCenters(c?.data?.centers || c?.data?.data?.centers || c?.data?.data || []);
    } catch { toast.error('Failed to fetch data'); }
    finally { setLoading(false); }
  };

  const handleCreate = async (data) => {
    try { await studentAPI.create(data); toast.success('Student created'); setShowForm(false); fetchData(); }
    catch (e) { toast.error(e.message || 'Failed to create'); }
  };
  const handleUpdate = async (data) => {
    try { await studentAPI.update(selectedStudent._id, data); toast.success('Student updated'); setShowForm(false); setSelectedStudent(null); fetchData(); }
    catch (e) { toast.error(e.message || 'Failed to update'); }
  };
  const handleDelete = async () => {
    try { await studentAPI.delete(selectedStudent._id); toast.success('Student deleted'); setShowDeleteDialog(false); setSelectedStudent(null); fetchData(); }
    catch (e) { toast.error(e.message || 'Failed to delete'); }
  };

  const filtered = students.filter((s) => {
    const name = s.fullName || s.studentName || '';
    const rsc = s.applicationId || s.rscNumber || '';
    const matchSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rsc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.mobile || s.mobileNumber || '').includes(searchQuery);
    const matchCenter = filterCenter === 'all' || 
      s.centerId?._id === filterCenter || 
      s.center?._id === filterCenter;
    return matchSearch && matchCenter;
  });

  const now = new Date();
  const thisMonth = students.filter(s => {
    const d = new Date(s.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">Manage student records and admissions</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary"><Upload className="w-4 h-4" /> Import</button>
          <button className="btn-secondary"><Download className="w-4 h-4" /> Export</button>
          <button className="btn-primary" onClick={() => { setSelectedStudent(null); setShowForm(true); }}>
            <Plus className="w-4 h-4" /> Add Student
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: students.length, color: 'text-gray-900' },
          { label: 'Active', value: students.filter(s => s.status === 'Active').length, color: 'text-emerald-600' },
          { label: 'Graduated', value: students.filter(s => s.status === 'Graduated').length, color: 'text-[#1a6fdf]' },
          { label: 'This Month', value: thisMonth.length, color: 'text-violet-600' },
        ].map((s) => (
          <div key={s.label} className="card">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="search" className="input pl-9 !py-1.5" placeholder="Search by name, RSC, or email…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <select value={filterCenter} onChange={e => setFilterCenter(e.target.value)} className="input !py-1.5 !text-sm w-44">
          <option value="all">All Centers</option>
          {centers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input !py-1.5 !text-sm w-36">
          <option value="all">All Status</option>
          <option value="Active">Active</option>
          <option value="Graduated">Graduated</option>
          <option value="Inactive">Inactive</option>
        </select>
        <span className="text-sm text-gray-500 flex-shrink-0">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card py-16">
          <div className="empty-state">
            <div className="empty-state-icon"><Users className="w-6 h-6" /></div>
            <p className="text-sm font-medium text-gray-700">No students found</p>
            <p className="text-xs text-gray-400 mt-1">
              {searchQuery || filterCenter !== 'all' ? 'Try adjusting your filters' : 'Click "Add Student" to create one'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((student) => (
            <StudentCard
              key={student._id}
              student={student}
              onView={() => navigate(`/students/${student._id}`)}
              onEdit={() => { setSelectedStudent(student); setShowForm(true); }}
            />
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setSelectedStudent(null); }}
        title={selectedStudent ? 'Edit Student' : 'Add New Student'} size="xl">
        <StudentForm initialData={selectedStudent} centers={centers}
          onSubmit={selectedStudent ? handleUpdate : handleCreate}
          onCancel={() => { setShowForm(false); setSelectedStudent(null); }} />
      </Modal>

      <ConfirmDialog isOpen={showDeleteDialog} onClose={() => { setShowDeleteDialog(false); setSelectedStudent(null); }}
        onConfirm={handleDelete} title="Delete Student"
        message={`Are you sure you want to delete ${selectedStudent?.studentName}? This action cannot be undone.`} />
    </div>
  );
};

export default StudentsList;
