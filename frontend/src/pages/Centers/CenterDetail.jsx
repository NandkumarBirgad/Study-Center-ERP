import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Users,
  Hotel,
  UtensilsCrossed,
  DollarSign,
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Calendar,
  Phone,
  Mail,
  User,
  Bed,
  ChefHat,
  FileText,
  Plus,
  Link as LinkIcon
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadSpinner';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { centerAPI, hostelAPI, messAPI } from '../../api';
import HostelForm from '../../components/forms/HostelForm';
import MessForm from '../../components/forms/MessForm';
import toast from 'react-hot-toast';

const CenterDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [centerData, setCenterData] = useState(null);
  const [showHostelForm, setShowHostelForm] = useState(false);
  const [showMessForm, setShowMessForm] = useState(false);
  const [showAllocateHostel, setShowAllocateHostel] = useState(false);
  const [showAllocateMess, setShowAllocateMess] = useState(false);
  const [showRemoveHostel, setShowRemoveHostel] = useState(false);
  const [showRemoveMess, setShowRemoveMess] = useState(false);
  const [allHostels, setAllHostels] = useState([]);
  const [allMesses, setAllMesses] = useState([]);
  const [allCenters, setAllCenters] = useState([]);
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [selectedMess, setSelectedMess] = useState(null);
  const [hostelToRemove, setHostelToRemove] = useState(null);
  const [messToRemove, setMessToRemove] = useState(null);

  useEffect(() => {
    fetchCenterDetails();
    fetchAllData();
  }, [id]);

  const fetchAllData = async () => {
    try {
      const [hostelsRes, messesRes, centersRes] = await Promise.all([
        hostelAPI.getAll(),
        messAPI.getAll(),
        centerAPI.getAll()
      ]);
      setAllHostels(hostelsRes?.data?.hostels || []);
      setAllMesses(messesRes?.data?.messFacilities || []);
      setAllCenters(centersRes?.data?.centers || []);
    } catch (error) {
      console.error('Failed to fetch data for allocation', error);
    }
  };

  const fetchCenterDetails = async () => {
    try {
      setLoading(true);
      const response = await centerAPI.getDetails(id);
      setCenterData(response.data);
    } catch (error) {
      toast.error('Failed to fetch center details');
      console.error(error);
      navigate('/centers');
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

  const handleCreateHostel = async (data) => {
    try {
      // Ensure center is set to current center
      const hostelData = { ...data, center: id };
      await hostelAPI.create(hostelData);
      toast.success('Hostel created successfully');
      setShowHostelForm(false);
      fetchCenterDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to create hostel');
    }
  };

  const handleCreateMess = async (data) => {
    try {
      // Map form fields to model fields
      const messData = {
        messName: data.messName,
        addresses: data.location || data.addresses,
        center: id, // Always set to current center
        hostel: data.hostel,
        capacity: data.seatingCapacity || data.capacity,
        monthlyFee: data.monthlyFee,
        status: data.isActive ? 'ACTIVE' : 'INACTIVE'
      };
      await messAPI.create(messData);
      toast.success('Mess facility created successfully');
      setShowMessForm(false);
      fetchCenterDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to create mess facility');
    }
  };

  const handleAllocateHostel = async () => {
    if (!selectedHostel) return;
    try {
      await hostelAPI.update(selectedHostel._id, { center: id });
      toast.success('Hostel allocated to center successfully');
      setShowAllocateHostel(false);
      setSelectedHostel(null);
      fetchCenterDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to allocate hostel');
    }
  };

  const handleAllocateMess = async () => {
    if (!selectedMess) return;
    try {
      await messAPI.update(selectedMess._id, { center: id });
      toast.success('Mess facility allocated to center successfully');
      setShowAllocateMess(false);
      setSelectedMess(null);
      fetchCenterDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to allocate mess facility');
    }
  };

  const handleRemoveHostel = async () => {
    if (!hostelToRemove) return;
    try {
      // Soft delete the hostel
      await hostelAPI.delete(hostelToRemove._id);
      toast.success('Hostel removed successfully');
      setShowRemoveHostel(false);
      setHostelToRemove(null);
      fetchCenterDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to remove hostel');
    }
  };

  const handleRemoveMess = async () => {
    if (!messToRemove) return;
    try {
      // Soft delete the mess
      await messAPI.delete(messToRemove._id);
      toast.success('Mess facility removed successfully');
      setShowRemoveMess(false);
      setMessToRemove(null);
      fetchCenterDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to remove mess facility');
    }
  };

  // Get hostels not allocated to this center (including unallocated ones)
  const unallocatedHostels = allHostels.filter(
    (h) => h.center?._id !== id || !h.center
  );

  // Get messes not allocated to this center (including unallocated ones)
  const unallocatedMesses = allMesses.filter(
    (m) => m.center?._id !== id || !m.center
  );

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!centerData) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500 text-lg">Center not found</p>
      </div>
    );
  }

  const { center, statistics, transactionSummary, data } = centerData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/centers')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{center.centerName}</h1>
            <p className="text-gray-600 mt-1">Center Details & Overview</p>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.students}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Hostels</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.hostels}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Hotel className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Mess Facilities</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.messes}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <UtensilsCrossed className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Transactions</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.transactions}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Center Information */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-indigo-600" />
          Center Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Location</p>
              <p className="font-medium text-gray-900">
                {center.city}, {center.state}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Summary */}
      {transactionSummary && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            Financial Summary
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
      )}

      {/* Students Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            Students ({data.students.length})
          </h2>
          {data.students.length > 0 && (
            <button
              onClick={() => navigate(`/students?center=${id}`)}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              View All →
            </button>
          )}
        </div>
        {data.students.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No students found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">RSC Number</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Mobile</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Admission Date</th>
                </tr>
              </thead>
              <tbody>
                {data.students.slice(0, 10).map((student) => (
                  <tr key={student._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-indigo-600 font-medium">
                      {student.rscNumber || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">{student.studentName || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{student.mobileNumber || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {formatDate(student.admissionDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.students.length > 10 && (
              <p className="text-sm text-gray-500 text-center py-3">
                Showing 10 of {data.students.length} students
              </p>
            )}
          </div>
        )}
      </div>

      {/* Hostels Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Hotel className="w-5 h-5 text-green-600" />
            Hostels ({data.hostels.length})
          </h2>
          <div className="flex items-center gap-2">
            {unallocatedHostels.length > 0 && (
              <button
                onClick={() => setShowAllocateHostel(true)}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                <LinkIcon className="w-4 h-4" />
                Allocate Existing
              </button>
            )}
            <button
              onClick={() => setShowHostelForm(true)}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              Add New
            </button>
            {data.hostels.length > 0 && (
              <button
                onClick={() => navigate(`/hostels?center=${id}`)}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                View All →
              </button>
            )}
          </div>
        </div>
        {data.hostels.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No hostels found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.hostels.map((hostel) => (
              <div
                key={hostel._id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{hostel.name}</h3>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      hostel.type === 'Boys'
                        ? 'bg-blue-100 text-blue-700'
                        : hostel.type === 'Girls'
                        ? 'bg-pink-100 text-pink-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {hostel.type}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{hostel.address}</p>
                <div className="flex items-center justify-between text-sm mb-3">
                  <div className="flex items-center gap-1 text-gray-600">
                    <Bed className="w-4 h-4" />
                    <span>
                      {hostel.occupancy || 0}/{hostel.capacity || 0}
                    </span>
                  </div>
                  <span className="text-gray-500">
                    {Math.round(((hostel.occupancy || 0) / (hostel.capacity || 1)) * 100)}% occupied
                  </span>
                </div>
                <button
                  onClick={() => {
                    setHostelToRemove(hostel);
                    setShowRemoveHostel(true);
                  }}
                  className="w-full px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                >
                  Remove from Center
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mess Facilities Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-orange-600" />
            Mess Facilities ({data.messes.length})
          </h2>
          <div className="flex items-center gap-2">
            {unallocatedMesses.length > 0 && (
              <button
                onClick={() => setShowAllocateMess(true)}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                <LinkIcon className="w-4 h-4" />
                Allocate Existing
              </button>
            )}
            <button
              onClick={() => setShowMessForm(true)}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              Add New
            </button>
            {data.messes.length > 0 && (
              <button
                onClick={() => navigate(`/mess?center=${id}`)}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                View All →
              </button>
            )}
          </div>
        </div>
        {data.messes.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No mess facilities found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.messes.map((mess) => (
              <div
                key={mess._id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{mess.messName}</h3>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      mess.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {mess.status}
                  </span>
                </div>
                {mess.hostel && (
                  <p className="text-sm text-gray-600 mb-2">
                    Hostel: {mess.hostel.name} ({mess.hostel.type})
                  </p>
                )}
                <p className="text-sm text-gray-600 mb-3">{mess.addresses}</p>
                <div className="flex items-center justify-between text-sm mb-3">
                  <div className="flex items-center gap-1 text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>Capacity: {mess.capacity}</span>
                  </div>
                  <span className="font-medium text-gray-900">
                    {formatCurrency(mess.monthlyFee)}/month
                  </span>
                </div>
                <button
                  onClick={() => {
                    setMessToRemove(mess);
                    setShowRemoveMess(true);
                  }}
                  className="w-full px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                >
                  Remove from Center
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Transactions Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Recent Transactions ({data.transactions.length})
          </h2>
          {data.transactions.length > 0 && (
            <button
              onClick={() => navigate(`/transactions?center=${id}`)}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              View All →
            </button>
          )}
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
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Student</th>
                </tr>
              </thead>
              <tbody>
                {data.transactions.slice(0, 10).map((transaction) => (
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
                      {transaction.admission
                        ? `${transaction.admission.rscNumber} - ${transaction.admission.studentName}`
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.transactions.length > 10 && (
              <p className="text-sm text-gray-500 text-center py-3">
                Showing 10 of {data.transactions.length} transactions
              </p>
            )}
          </div>
        )}
      </div>

      {/* Add New Hostel Modal */}
      <Modal
        isOpen={showHostelForm}
        onClose={() => setShowHostelForm(false)}
        title="Add New Hostel"
        size="lg"
      >
        <HostelForm
          initialData={{ center: id }}
          centers={[{ _id: id, centerName: center.centerName, city: center.city, state: center.state }]}
          onSubmit={handleCreateHostel}
          onCancel={() => setShowHostelForm(false)}
        />
      </Modal>

      {/* Allocate Existing Hostel Modal */}
      <Modal
        isOpen={showAllocateHostel}
        onClose={() => {
          setShowAllocateHostel(false);
          setSelectedHostel(null);
        }}
        title="Allocate Existing Hostel to Center"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Select a hostel to allocate to <strong>{center.centerName}</strong>
          </p>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {unallocatedHostels.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No unallocated hostels found</p>
            ) : (
              unallocatedHostels.map((hostel) => (
                <div
                  key={hostel._id}
                  onClick={() => setSelectedHostel(hostel)}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedHostel?._id === hostel._id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{hostel.name}</p>
                      <p className="text-sm text-gray-600">
                        {hostel.center?.centerName || 'Unallocated'} • {hostel.type}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        hostel.type === 'Boys'
                          ? 'bg-blue-100 text-blue-700'
                          : hostel.type === 'Girls'
                          ? 'bg-pink-100 text-pink-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {hostel.type}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={() => {
                setShowAllocateHostel(false);
                setSelectedHostel(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleAllocateHostel}
              disabled={!selectedHostel}
              className="btn-primary"
            >
              Allocate Hostel
            </button>
          </div>
        </div>
      </Modal>

      {/* Add New Mess Modal */}
      <Modal
        isOpen={showMessForm}
        onClose={() => setShowMessForm(false)}
        title="Add New Mess Facility"
        size="lg"
      >
        <MessForm
          initialData={{ center: id }}
          centers={[{ _id: id, centerName: center.centerName, city: center.city, state: center.state }]}
          hostels={data.hostels}
          onSubmit={handleCreateMess}
          onCancel={() => setShowMessForm(false)}
        />
      </Modal>

      {/* Allocate Existing Mess Modal */}
      <Modal
        isOpen={showAllocateMess}
        onClose={() => {
          setShowAllocateMess(false);
          setSelectedMess(null);
        }}
        title="Allocate Existing Mess Facility to Center"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Select a mess facility to allocate to <strong>{center.centerName}</strong>
          </p>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {unallocatedMesses.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No unallocated mess facilities found</p>
            ) : (
              unallocatedMesses.map((mess) => (
                <div
                  key={mess._id}
                  onClick={() => setSelectedMess(mess)}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedMess?._id === mess._id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{mess.messName}</p>
                      <p className="text-sm text-gray-600">
                        {mess.center?.centerName || 'Unallocated'}
                        {mess.hostel && ` • Hostel: ${mess.hostel.name}`}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        mess.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {mess.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={() => {
                setShowAllocateMess(false);
                setSelectedMess(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleAllocateMess}
              disabled={!selectedMess}
              className="btn-primary"
            >
              Allocate Mess
            </button>
          </div>
        </div>
      </Modal>

      {/* Remove Hostel Confirmation */}
      <ConfirmDialog
        isOpen={showRemoveHostel}
        onClose={() => {
          setShowRemoveHostel(false);
          setHostelToRemove(null);
        }}
        onConfirm={handleRemoveHostel}
        title="Remove Hostel"
        message={`Are you sure you want to remove "${hostelToRemove?.name}"? This will soft delete the hostel.`}
        confirmText="Remove"
      />

      {/* Remove Mess Confirmation */}
      <ConfirmDialog
        isOpen={showRemoveMess}
        onClose={() => {
          setShowRemoveMess(false);
          setMessToRemove(null);
        }}
        onConfirm={handleRemoveMess}
        title="Remove Mess Facility"
        message={`Are you sure you want to remove "${messToRemove?.messName}"? This will soft delete the mess facility.`}
        confirmText="Remove"
      />
    </div>
  );
};

export default CenterDetail;

