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
  TrendingDown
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

  const { student, statistics, data } = studentData;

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
            <h1 className="text-3xl font-bold text-gray-900">{student.studentName || 'N/A'}</h1>
            <p className="text-gray-600 mt-1">Student Details & Overview</p>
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
              <p className="text-sm text-gray-600 mb-1">RSC Number</p>
              <p className="text-2xl font-bold text-gray-900">{student.rscNumber || 'N/A'}</p>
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
                {formatDate(student.admissionDate)}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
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
                {student.center?.centerName || 'N/A'} - {student.center?.city || 'N/A'}, {student.center?.state || 'N/A'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Mobile Number</p>
              <p className="font-medium text-gray-900">{student.mobileNumber || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Date of Birth</p>
              <p className="font-medium text-gray-900">{formatDate(student.dob)}</p>
            </div>
          </div>
          {student.aadharNumber && (
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Aadhar Number</p>
                <p className="font-medium text-gray-900">{student.aadharNumber}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Addresses Section */}
      {student.addresses && student.addresses.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            Addresses ({student.addresses.length})
          </h2>
          <div className="space-y-3">
            {student.addresses.map((address, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                    {address.addressType}
                  </span>
                </div>
                <p className="text-gray-900">{address.addressLine}</p>
              </div>
            ))}
          </div>
        </div>
      )}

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

