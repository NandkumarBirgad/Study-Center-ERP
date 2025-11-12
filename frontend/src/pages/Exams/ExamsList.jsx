import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Calendar, Award, Rocket, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadSpinner';
import { examAPI, centerAPI } from '../../api';
import ExamForm from '../../components/forms/ExamForm';

const STATUS_COLORS = {
  DRAFT: 'bg-yellow-100 text-yellow-800',
  ACTIVE: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-red-100 text-red-600'
};

const EXAM_TYPE_COLORS = {
  ENTRANCE: 'bg-indigo-100 text-indigo-700',
  SEMESTER: 'bg-purple-100 text-purple-700',
  FINAL: 'bg-emerald-100 text-emerald-700',
  OTHER: 'bg-gray-100 text-gray-700'
};

const ExamsList = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState([]);
  const [centers, setCenters] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [filters, setFilters] = useState({ status: 'ALL', examType: 'ALL' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [examsRes, centersRes] = await Promise.all([
        examAPI.getAll(),
        centerAPI.getAll()
      ]);
      setExams(examsRes?.data?.data?.exams || []);
      setCenters(centersRes?.data?.centers || []);
    } catch (error) {
      toast.error('Failed to load examinations');
    } finally {
      setLoading(false);
    }
  };

  const filteredExams = exams.filter((exam) => {
    const statusMatch = filters.status === 'ALL' || exam.status === filters.status;
    const typeMatch = filters.examType === 'ALL' || exam.examType === filters.examType;
    return statusMatch && typeMatch;
  });

  const handleCreate = async (data) => {
    try {
      await examAPI.create(data);
      toast.success('Exam created successfully');
      setShowForm(false);
      setSelectedExam(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create exam');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await examAPI.update(selectedExam._id, data);
      toast.success('Exam updated successfully');
      setShowForm(false);
      setSelectedExam(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update exam');
    }
  };

  const handleDelete = async (examId) => {
    if (!window.confirm('Are you sure you want to delete this exam?')) return;
    try {
      await examAPI.delete(examId);
      toast.success('Exam deleted');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete exam');
    }
  };

  const handleActivate = async (examId) => {
    try {
      await examAPI.activate(examId);
      toast.success('Exam activated');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to activate exam');
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Examinations</h1>
          <p className="text-gray-600 mt-1">
            Manage exams, upload marks, and handle allocations
          </p>
        </div>
        <button
          className="btn-primary flex items-center gap-2"
          onClick={() => {
            setSelectedExam(null);
            setShowForm(true);
          }}
        >
          <Plus className="w-4 h-4" />
          Create Exam
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Status:</span>
          {['ALL', 'DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED'].map((status) => (
            <button
              key={status}
              className={`text-xs px-3 py-1 rounded-full border ${
                filters.status === status
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
              onClick={() => setFilters((prev) => ({ ...prev, status }))}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Type:</span>
          {['ALL', 'ENTRANCE', 'SEMESTER', 'FINAL', 'OTHER'].map((type) => (
            <button
              key={type}
              className={`text-xs px-3 py-1 rounded-full border ${
                filters.examType === type
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
              onClick={() => setFilters((prev) => ({ ...prev, examType: type }))}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {filteredExams.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center">
          <ShieldAlert className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-1">No exams found</h3>
          <p className="text-sm text-gray-500">
            Create an exam to start managing marks and allocations.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {filteredExams.map((exam) => (
            <div key={exam._id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    {exam.examName}
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${EXAM_TYPE_COLORS[exam.examType] || 'bg-gray-100 text-gray-700'}`}
                    >
                      {exam.examType}
                    </span>
                  </h2>
                  <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {new Date(exam.examDate).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_COLORS[exam.status] || 'bg-gray-100 text-gray-700'}`}
                >
                  {exam.status}
                </span>
              </div>

      <div className="space-y-2">
                <p className="text-sm text-gray-600">{exam.description || 'No description provided.'}</p>
                <div className="flex flex-wrap gap-2">
                  {exam.centers?.map((center) => (
                    <span key={center._id} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full">
                      {center.centerName}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>{exam.status === 'ACTIVE' ? 'Accepting responses' : 'Drafted'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Rocket className="w-4 h-4 text-emerald-500" />
                    <span>{exam.centers?.length || 0} centers</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/exams/${exam._id}`)}
                    className="btn-secondary px-3 py-2 text-sm"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => {
                      setSelectedExam(exam);
                      setShowForm(true);
                    }}
                    className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleActivate(exam._id)}
                    className="px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Activate
                  </button>
                  <button
                    onClick={() => handleDelete(exam._id)}
                    className="px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setSelectedExam(null);
        }}
        title={selectedExam ? 'Edit Exam' : 'Create Exam'}
        size="lg"
      >
        <ExamForm
          initialData={selectedExam}
          centers={centers}
          onSubmit={selectedExam ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setSelectedExam(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default ExamsList;


