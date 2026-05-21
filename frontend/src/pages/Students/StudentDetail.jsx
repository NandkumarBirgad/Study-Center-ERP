import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  User,
  MapPin,
  Calendar,
  Phone,
  ArrowLeft,
  Building2,
  Edit,
  FileText,
  DollarSign,
  TrendingUp,
  TrendingDown,
  BookOpen,
  Target
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadSpinner';
import Modal from '../../components/common/Modal';
import { studentAPI } from '../../api';
import StudentForm from '../../components/forms/StudentForm';
import toast from 'react-hot-toast';

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);

  useEffect(() => {
    fetchStudentDetails();
  }, [id]);

  const fetchStudentDetails = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getDetails(id);
      setStudentData(response.data);
    } catch (error) {
      toast.error('Failed to fetch student details');
      console.error(error);
      navigate('/students');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleUpdateStudent = async (data) => {
    try {
      await studentAPI.update(id, data);
      toast.success('Student updated successfully');
      setShowEditForm(false);
      fetchStudentDetails();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to update student');
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!studentData) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500 text-lg">Student not found</p>
      </div>
    );
  }

  const { student, statistics, data, hostel, mess } = studentData;

  // Calculate transaction summary
  const transactionSummary = data.transactions.reduce(
    (acc, t) => {
      if (t.type === 'CREDIT') {
        acc.credit.total += t.amount;
        acc.credit.count += 1;
      } else {
        acc.debit.total += t.amount;
        acc.debit.count += 1;
      }
      return acc;
    },
    { credit: { total: 0, count: 0 }, debit: { total: 0, count: 0 }, balance: 0 }
  );
  transactionSummary.balance = transactionSummary.credit.total - transactionSummary.debit.total;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/students')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{student.fullName || student.studentName || 'N/A'}</h1>
            <p className="text-gray-600 mt-1">Student Details & Overview</p>
            {student.prn && (
              <span className="inline-block mt-2 font-mono font-extrabold text-sm text-indigo-700 bg-indigo-100 px-3 py-1 rounded-lg border border-indigo-200">
                🎓 {student.prn}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => setShowEditForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Edit className="w-4 h-4" />
          Edit Details
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Transactions</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.transactions}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Fee Paid</p>
              <p className="text-2xl font-bold text-green-700">{formatCurrency(statistics.totalPaid || 0)}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">RSC Number</p>
              <p className="text-2xl font-bold text-gray-900">{student.applicationId || student.rscNumber || 'N/A'}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <User className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Admission Date</p>
              <p className="text-lg font-bold text-gray-900">
                {formatDate(student.createdAt || student.admissionDate)}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Hostel & Mess Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Hostel Info */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-600" />
            Hostel Allocation
          </h2>
          {hostel ? (
            <div className="space-y-3">
              <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Room Number</p>
                    <p className="text-2xl font-extrabold text-indigo-700">{hostel.roomNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Bed Number</p>
                    <p className="text-2xl font-extrabold text-indigo-700">{hostel.bedNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Room Type</p>
                    <p className="font-semibold text-gray-800">{hostel.roomType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Center</p>
                    <p className="font-semibold text-gray-800">{hostel.center}</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-400">{hostel.occupiedBeds}/{hostel.totalBeds} beds occupied</p>
            </div>
          ) : (
            <div className="text-center py-6">
              {student.facilities?.hostel ? (
                <>
                  <p className="text-yellow-600 font-medium">⏳ Hostel opted — Pending Allocation</p>
                  <p className="text-xs text-gray-400 mt-1">Admin will assign a room soon</p>
                </>
              ) : (
                <p className="text-gray-400">Hostel not opted</p>
              )}
            </div>
          )}
        </div>

        {/* Mess Info */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-orange-500" />
            Mess Usage (Last 7 Days)
          </h2>
          {student.facilities?.mess ? (
            mess && mess.totalMeals > 0 ? (
              <div className="space-y-3">
                <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                  <p className="text-xs text-gray-500 mb-1">Total Meals Had</p>
                  <p className="text-3xl font-extrabold text-orange-600">{mess.totalMeals}</p>
                  <p className="text-xs text-gray-400">in last 7 days</p>
                </div>
                <div className="space-y-2">
                  {mess.last7Days?.map((day, i) => (
                    <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-100">
                      <span className="text-sm text-gray-600">{new Date(day.date).toLocaleDateString()}</span>
                      <div className="flex gap-1">
                        {day.meals.map((m, j) => (
                          <span key={j} className="text-xs px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full">{m}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-gray-400">No mess scans in last 7 days</p>
              </div>
            )
          ) : (
            <div className="text-center py-6">
              <p className="text-gray-400">Mess not opted</p>
            </div>
          )}
        </div>
      </div>

      {/* Student Information */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-purple-600" />
          Student Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Center</p>
              <p className="font-medium text-gray-900">
                {student.centerId?.name || student.center?.centerName || 'N/A'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Mobile Number</p>
              <p className="font-medium text-gray-900">{student.mobile || student.mobileNumber || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Date of Birth</p>
              <p className="font-medium text-gray-900">{formatDate(student.dob)}</p>
            </div>
          </div>
          {(student.aadhaar || student.aadharNumber) && (
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Aadhar Number</p>
                <p className="font-medium text-gray-900">{student.aadhaar || student.aadharNumber}</p>
              </div>
            </div>
          )}
          {student.parentMobile && (
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Parent Mobile</p>
                <p className="font-medium text-gray-900">{student.parentMobile}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Academic & Goals Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Academic Details
          </h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Education</p>
              <p className="font-medium text-gray-900">{student.course || student.education || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Percentage</p>
              <p className="font-medium text-gray-900">{student.percentage || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Qualified Exams</p>
              <p className="font-medium text-gray-900">
                {student.qualifyExams && student.qualifyExams.length > 0 
                  ? student.qualifyExams.join(', ') 
                  : 'None'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Scholarship Status</p>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                student.scholarshipStatus === 'Scholarship' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
              }`}>
                {student.scholarshipStatus || 'Regular'}
              </span>
            </div>
            {student.rfidCardNo && (
              <div>
                <p className="text-sm text-gray-600">RFID Card Number</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-bold text-blue-700 bg-blue-100 px-3 py-1 rounded-md border border-blue-200">
                    {student.rfidCardNo}
                  </span>
                  <span className="text-xs font-medium text-red-500 bg-red-50 px-2 py-1 rounded border border-red-100">
                    Valid till: {formatDate(student.validityEnd)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-rose-600" />
            Goals & Interests
          </h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Targeted Post</p>
              <p className="font-medium text-gray-900">{student.targetedPost || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Aim of Life</p>
              <p className="font-medium text-gray-900">{student.aimOfLife || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Hobbies</p>
              <p className="font-medium text-gray-900">{student.hobbies || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Addresses Section */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-emerald-600" />
          Addresses
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="mb-2">
              <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                Home Address
              </span>
            </div>
            <p className="text-gray-900">{student.address || 'N/A'}</p>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="mb-2">
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                Local Address
              </span>
            </div>
            <p className="text-gray-900">{student.localAddress || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Transaction Summary */}
      {transactionSummary.credit.count > 0 || transactionSummary.debit.count > 0 ? (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            Transaction Summary
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Total Credit</p>
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-green-700">
                {formatCurrency(transactionSummary.credit.total)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {transactionSummary.credit.count} transactions
              </p>
            </div>

            <div className="bg-red-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Total Debit</p>
                <TrendingDown className="w-4 h-4 text-red-600" />
              </div>
              <p className="text-2xl font-bold text-red-700">
                {formatCurrency(transactionSummary.debit.total)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {transactionSummary.debit.count} transactions
              </p>
            </div>

            <div className={`rounded-lg p-4 ${
              transactionSummary.balance >= 0 ? 'bg-blue-50' : 'bg-orange-50'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Balance</p>
                {transactionSummary.balance >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-orange-600" />
                )}
              </div>
              <p className={`text-2xl font-bold ${
                transactionSummary.balance >= 0 ? 'text-blue-700' : 'text-orange-700'
              }`}>
                {formatCurrency(transactionSummary.balance)}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Transactions Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Transactions ({data.transactions.length})
          </h2>
        </div>
        {data.transactions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No transactions found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Type</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Details</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Amount</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Center</th>
                </tr>
              </thead>
              <tbody>
                {data.transactions.map((transaction) => (
                  <tr key={transaction._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {formatDate(transaction.date)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          transaction.type === 'CREDIT'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">{transaction.category}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{transaction.details || 'N/A'}</td>
                    <td
                      className={`py-3 px-4 text-sm font-medium ${
                        transaction.type === 'CREDIT' ? 'text-green-700' : 'text-red-700'
                      }`}
                    >
                      {transaction.type === 'CREDIT' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {transaction.center?.centerName || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Student Modal */}
      <Modal
        isOpen={showEditForm}
        onClose={() => setShowEditForm(false)}
        title="Edit Student"
        size="lg"
      >
        <StudentForm
          initialData={student}
          centers={student.center ? [student.center] : []}
          onSubmit={handleUpdateStudent}
          onCancel={() => setShowEditForm(false)}
        />
      </Modal>
    </div>
  );
};

export default StudentDetail;

