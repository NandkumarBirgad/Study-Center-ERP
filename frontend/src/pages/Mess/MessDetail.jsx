import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  MapPin,
  Users,
  ArrowLeft,
  Building2,
  Hotel,
  Plus,
  Link as LinkIcon,
  Edit,
  DollarSign,
  X,
  Bed
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadSpinner';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { messAPI, hostelAPI, centerAPI } from '../../api';
import MessForm from '../../components/forms/MessForm';
import toast from 'react-hot-toast';

const MessDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [messData, setMessData] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showAllocateHostel, setShowAllocateHostel] = useState(false);
  const [showRemoveHostel, setShowRemoveHostel] = useState(false);
  const [allHostels, setAllHostels] = useState([]);
  const [allCenters, setAllCenters] = useState([]);
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [hostelToRemove, setHostelToRemove] = useState(null);

  useEffect(() => {
    fetchMessDetails();
    fetchAllData();
  }, [id]);

  const fetchAllData = async () => {
    try {
      const [hostelsRes, centersRes] = await Promise.all([
        hostelAPI.getAll(),
        centerAPI.getAll()
      ]);
      setAllHostels(hostelsRes?.data?.hostels || []);
      setAllCenters(centersRes?.data?.centers || []);
    } catch (error) {
      console.error('Failed to fetch data for allocation', error);
    }
  };

  const fetchMessDetails = async () => {
    try {
      setLoading(true);
      const response = await messAPI.getDetails(id);
      setMessData(response.data);
    } catch (error) {
      toast.error('Failed to fetch mess details');
      console.error(error);
      navigate('/mess');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleUpdateMess = async (data) => {
    try {
      // Map form fields to model fields
      const updateData = {
        messName: data.messName,
        addresses: data.location || data.addresses,
        center: data.center || messData?.mess?.center?._id,
        hostel: data.hostel || messData?.mess?.hostel?._id || null,
        capacity: data.seatingCapacity || data.capacity,
        monthlyFee: data.monthlyFee,
        status: data.isActive ? 'ACTIVE' : 'INACTIVE'
      };
      await messAPI.update(id, updateData);
      toast.success('Mess facility updated successfully');
      setShowEditForm(false);
      fetchMessDetails();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to update mess facility');
    }
  };

  const handleAllocateHostel = async () => {
    if (!selectedHostel) return;
    try {
      await messAPI.update(id, { hostel: selectedHostel._id });
      toast.success('Hostel allocated to mess facility successfully');
      setShowAllocateHostel(false);
      setSelectedHostel(null);
      fetchMessDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to allocate hostel');
    }
  };

  const handleRemoveHostel = async () => {
    if (!hostelToRemove) return;
    try {
      // Unallocate hostel by setting it to null
      await messAPI.update(id, { hostel: null });
      toast.success('Hostel unallocated from mess facility successfully');
      setShowRemoveHostel(false);
      setHostelToRemove(null);
      fetchMessDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to remove hostel');
    }
  };

  // Get hostels in the same center that are not allocated to this mess
  const availableHostels = allHostels.filter(
    (h) => h.center?._id === messData?.mess?.center?._id && 
           h._id !== messData?.mess?.hostel?._id
  );

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!messData) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500 text-lg">Mess facility not found</p>
      </div>
    );
  }

  const { mess, students = [], statistics = {} } = messData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/mess')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{mess.messName}</h1>
            <p className="text-gray-600 mt-1">Mess Facility Details & Overview</p>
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
              <p className="text-sm text-gray-600 mb-1">Capacity</p>
              <p className="text-2xl font-bold text-gray-900">{mess.capacity || 0}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Monthly Fee</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(mess.monthlyFee || 0)}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Status</p>
              <p className="text-2xl font-bold text-gray-900">{mess.status || 'N/A'}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <UtensilsCrossed className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Students</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.students || students.length}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Mess Information */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <UtensilsCrossed className="w-5 h-5 text-orange-600" />
          Mess Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Center</p>
              <p className="font-medium text-gray-900">
                {mess.center?.centerName} - {mess.center?.city}, {mess.center?.state}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Address</p>
              <p className="font-medium text-gray-900">{mess.addresses || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded text-sm font-medium ${
                mess.status === 'ACTIVE'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {mess.status || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Hostel Allocation Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Hotel className="w-5 h-5 text-green-600" />
            Allocated Hostel
          </h2>
          <div className="flex items-center gap-2">
            {!mess.hostel && availableHostels.length > 0 && (
              <button
                onClick={() => setShowAllocateHostel(true)}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                <LinkIcon className="w-4 h-4" />
                Allocate Hostel
              </button>
            )}
            {mess.hostel && (
              <button
                onClick={() => {
                  setHostelToRemove(mess.hostel);
                  setShowRemoveHostel(true);
                }}
                className="btn-secondary flex items-center gap-2 text-sm bg-red-50 text-red-600 hover:bg-red-100"
              >
                <X className="w-4 h-4" />
                Unallocate Hostel
              </button>
            )}
          </div>
        </div>
        {mess.hostel ? (
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">{mess.hostel.name}</h3>
                <p className="text-sm text-gray-600 mt-1">{mess.hostel.address || 'N/A'}</p>
              </div>
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${
                  mess.hostel.type === 'Boys'
                    ? 'bg-blue-100 text-blue-700'
                    : mess.hostel.type === 'Girls'
                    ? 'bg-pink-100 text-pink-700'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {mess.hostel.type}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Bed className="w-4 h-4" />
                <span>
                  Occupancy: {mess.hostel.occupancy || 0}/{mess.hostel.capacity || 0}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                <span>
                  {Math.round(((mess.hostel.occupancy || 0) / (mess.hostel.capacity || 1)) * 100)}% occupied
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 border border-dashed border-gray-300 rounded-lg">
            <Hotel className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No hostel allocated</p>
            {availableHostels.length > 0 && (
              <button
                onClick={() => setShowAllocateHostel(true)}
                className="mt-4 btn-primary text-sm"
              >
                Allocate a Hostel
              </button>
            )}
          </div>
        )}
      </div>

      {/* Edit Mess Modal */}
      <Modal
        isOpen={showEditForm}
        onClose={() => setShowEditForm(false)}
        title="Edit Mess Facility"
        size="lg"
      >
        <MessForm
          initialData={{
            ...mess,
            location: mess.addresses,
            seatingCapacity: mess.capacity,
            isActive: mess.status === 'ACTIVE',
            center: mess.center?._id,
            hostel: mess.hostel?._id
          }}
          centers={[mess.center]}
          hostels={mess.hostel ? [mess.hostel] : allHostels.filter(h => h.center?._id === mess.center?._id)}
          onSubmit={handleUpdateMess}
          onCancel={() => setShowEditForm(false)}
        />
      </Modal>

      {/* Students Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-600" />
            Students ({students.length})
          </h2>
        </div>
        {students.length === 0 ? (
          <p className="text-sm text-gray-500">No students currently associated with this mess.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    RSC Number
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hostel
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Admission Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr key={student._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-indigo-600">
                      {student.rscNumber || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {student.studentName || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {student.hostel?.name || 'Not assigned'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {student.admissionDate
                        ? new Date(student.admissionDate).toLocaleDateString()
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Allocate Hostel Modal */}
      <Modal
        isOpen={showAllocateHostel}
        onClose={() => {
          setShowAllocateHostel(false);
          setSelectedHostel(null);
        }}
        title="Allocate Hostel to Mess Facility"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Select a hostel to allocate to <strong>{mess.messName}</strong>
          </p>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {availableHostels.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No available hostels found in this center</p>
            ) : (
              availableHostels.map((hostel) => (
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

      {/* Remove Hostel Confirmation */}
      <ConfirmDialog
        isOpen={showRemoveHostel}
        onClose={() => {
          setShowRemoveHostel(false);
          setHostelToRemove(null);
        }}
        onConfirm={handleRemoveHostel}
        title="Unallocate Hostel from Mess Facility"
        message={`Are you sure you want to unallocate "${hostelToRemove?.name}" from this mess facility? The mess will remain in the center but unallocated to any hostel.`}
        confirmText="Unallocate"
      />
    </div>
  );
};

export default MessDetail;

