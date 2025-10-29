import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Upload } from 'lucide-react';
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

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentsData, centersData] = await Promise.all([
        studentAPI.getAll(),
        centerAPI.getAll(),
      ]);
      setStudents(studentsData?.data?.students);
      setCenters(centersData?.data?.centers);
    } catch (error) {
      toast.error('Failed to fetch data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      await studentAPI.create(data);
      toast.success('Student created successfully');
      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to create student');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await studentAPI.update(selectedStudent._id, data);
      toast.success('Student updated successfully');
      setShowForm(false);
      setSelectedStudent(null);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to update student');
    }
  };

  const handleDelete = async () => {
    try {
      await studentAPI.delete(selectedStudent._id);
      toast.success('Student deleted successfully');
      setShowDeleteDialog(false);
      setSelectedStudent(null);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to delete student');
    }
  };

  const handleView = (student) => {
    navigate(`/students/${student._id}`);
  };

  const handleEdit = (student) => {
    setSelectedStudent(student);
    setShowForm(true);
  };

  const handleDeleteClick = (student) => {
    setSelectedStudent(student);
    setShowDeleteDialog(true);
  };

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rscNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCenter =
      filterCenter === 'all' || student.center?._id === filterCenter;

    return matchesSearch && matchesCenter;
  });

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-600 mt-1">
            Manage student records and information
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Import
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export
          </button>
          <button
            onClick={() => {
              setSelectedStudent(null);
              setShowForm(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Student
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Total Students</p>
          <p className="text-2xl font-bold text-gray-900">{students.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Active</p>
          <p className="text-2xl font-bold text-green-600">
            {students.filter((s) => s.status === 'Active').length}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Graduated</p>
          <p className="text-2xl font-bold text-blue-600">
            {students.filter((s) => s.status === 'Graduated').length}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">This Month</p>
          <p className="text-2xl font-bold text-purple-600">
            {
              students.filter((s) => {
                const createdAt = new Date(s.createdAt);
                const now = new Date();
                return (
                  createdAt.getMonth() === now.getMonth() &&
                  createdAt.getFullYear() === now.getFullYear()
                );
              }).length
            }
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <input
              type="search"
              placeholder="Search by name, RSC number, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
            />
          </div>
          <div>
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
          </div>
        </div>
      </div>

      {/* Students Grid */}
      {filteredStudents.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">No students found</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchQuery || filterCenter !== 'all'
              ? 'Try adjusting your filters'
              : 'Click "Add Student" to create one'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student) => (
            <StudentCard
              key={student._id}
              student={student}
              onView={handleView}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setSelectedStudent(null);
        }}
        title={selectedStudent ? 'Edit Student' : 'Add New Student'}
        size="xl"
      >
        <StudentForm
          initialData={selectedStudent}
          centers={centers}
          onSubmit={selectedStudent ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setSelectedStudent(null);
          }}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedStudent(null);
        }}
        onConfirm={handleDelete}
        title="Delete Student"
        message={`Are you sure you want to delete ${selectedStudent?.firstName} ${selectedStudent?.lastName}? This action cannot be undone.`}
      />
    </div>
  );
};

export default StudentsList;
