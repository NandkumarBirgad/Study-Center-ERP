import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DollarSign,
  Calendar,
  ArrowLeft,
  Building2,
  User,
  Edit,
  FileText,
  Tag
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadSpinner';
import Modal from '../../components/common/Modal';
import { transactionAPI, centerAPI, studentAPI } from '../../api';
import TransactionForm from '../../components/forms/TransactionForm';
import toast from 'react-hot-toast';

const TransactionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [transactionData, setTransactionData] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [centers, setCenters] = useState([]);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchTransactionDetails();
    fetchAllData();
  }, [id]);

  const fetchAllData = async () => {
    try {
      const [centersRes, studentsRes] = await Promise.all([
        centerAPI.getAll(),
        studentAPI.getAll()
      ]);
      setCenters(centersRes?.data?.centers || []);
      setStudents(studentsRes?.data?.students || []);
    } catch (error) {
      console.error('Failed to fetch data for form', error);
    }
  };

  const fetchTransactionDetails = async () => {
    try {
      setLoading(true);
      const response = await transactionAPI.getDetails(id);
      setTransactionData(response.data);
    } catch (error) {
      toast.error('Failed to fetch transaction details');
      console.error(error);
      navigate('/transactions');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleUpdateTransaction = async (data) => {
    try {
      // Map form fields to backend model fields
      const transactionData = {
        type: data.type,
        category: data.category,
        amount: data.amount,
        date: data.date,
        center: data.center,
        admission: data.student || data.admission || null, // Map student to admission
        details: data.description || data.details || '', // Map description to details
        remark: data.remark || ''
      };
      await transactionAPI.update(id, transactionData);
      toast.success('Transaction updated successfully');
      setShowEditForm(false);
      fetchTransactionDetails();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to update transaction');
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!transactionData) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500 text-lg">Transaction not found</p>
      </div>
    );
  }

  const { transaction } = transactionData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/transactions')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Transaction Details</h1>
            <p className="text-gray-600 mt-1">View and manage transaction information</p>
          </div>
        </div>
        <button
          onClick={() => setShowEditForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Edit className="w-4 h-4" />
          Edit Transaction
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Amount</p>
              <p className={`text-2xl font-bold ${
                transaction.type === 'CREDIT' ? 'text-green-700' : 'text-red-700'
              }`}>
                {transaction.type === 'CREDIT' ? '+' : '-'}
                {formatCurrency(transaction.amount)}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              transaction.type === 'CREDIT' ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <DollarSign className={`w-6 h-6 ${
                transaction.type === 'CREDIT' ? 'text-green-600' : 'text-red-600'
              }`} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Type</p>
              <span
                className={`px-3 py-1 rounded text-sm font-medium ${
                  transaction.type === 'CREDIT'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {transaction.type}
              </span>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Tag className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Date</p>
              <p className="text-sm font-bold text-gray-900">
                {formatDate(transaction.date)}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Information */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          Transaction Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Tag className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Category</p>
              <p className="font-medium text-gray-900">{transaction.category || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Center</p>
              <p className="font-medium text-gray-900">
                {transaction.center?.centerName || 'N/A'} - {transaction.center?.city || 'N/A'}, {transaction.center?.state || 'N/A'}
              </p>
            </div>
          </div>
          {transaction.admission && (
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Student</p>
                <p className="font-medium text-gray-900">
                  {transaction.admission.rscNumber} - {transaction.admission.studentName}
                </p>
                {transaction.admission.mobileNumber && (
                  <p className="text-xs text-gray-500 mt-1">
                    {transaction.admission.mobileNumber}
                  </p>
                )}
              </div>
            </div>
          )}
          {transaction.details && (
            <div className="flex items-start gap-3 md:col-span-2">
              <FileText className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Details</p>
                <p className="font-medium text-gray-900">{transaction.details}</p>
              </div>
            </div>
          )}
          {transaction.remark && (
            <div className="flex items-start gap-3 md:col-span-2">
              <FileText className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-sm text-gray-600">Remark</p>
                <p className="font-medium text-gray-900">{transaction.remark}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Transaction Modal */}
      <Modal
        isOpen={showEditForm}
        onClose={() => setShowEditForm(false)}
        title="Edit Transaction"
        size="lg"
      >
        <TransactionForm
          initialData={{
            ...transaction,
            center: transaction.center?._id,
            student: transaction.admission?._id || '', // Map admission to student for form
            description: transaction.details || '', // Map details to description for form
            date: transaction.date ? new Date(transaction.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
          }}
          centers={centers}
          students={students}
          onSubmit={handleUpdateTransaction}
          onCancel={() => setShowEditForm(false)}
        />
      </Modal>
    </div>
  );
};

export default TransactionDetail;

