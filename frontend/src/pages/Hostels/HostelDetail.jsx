import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Hotel,
  MapPin,
  Users,
  UtensilsCrossed,
  ArrowLeft,
  Bed,
  Building2,
  Plus,
  Link as LinkIcon,
  X,
  Check
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadSpinner';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { hostelAPI, messAPI, centerAPI } from '../../api';
import MessForm from '../../components/forms/MessForm';
import toast from 'react-hot-toast';

const HostelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [hostelData, setHostelData] = useState(null);
  const [showMessForm, setShowMessForm] = useState(false);
  const [showAllocateMess, setShowAllocateMess] = useState(false);
  const [showRemoveMess, setShowRemoveMess] = useState(false);
  const [showAmenitiesModal, setShowAmenitiesModal] = useState(false);
  const [allMesses, setAllMesses] = useState([]);
  const [allHostels, setAllHostels] = useState([]);
  const [allCenters, setAllCenters] = useState([]);
  const [selectedMess, setSelectedMess] = useState(null);
  const [messToRemove, setMessToRemove] = useState(null);
  const [newAmenity, setNewAmenity] = useState('');
  const [availableAmenities, setAvailableAmenities] = useState([
    'WiFi', 'AC', 'Laundry', 'Gym', 'Security', 'Parking', 'Canteen', 'Library',
    'Study Room', 'Recreation Room', 'Medical Room', 'Store Room'
  ]);

  useEffect(() => {
    fetchHostelDetails();
    fetchAllData();
  }, [id]);

  const fetchAllData = async () => {
    try {
      const [messesRes, hostelsRes, centersRes] = await Promise.all([
        messAPI.getAll(),
        hostelAPI.getAll(),
        centerAPI.getAll()
      ]);
      setAllMesses(messesRes?.data?.messFacilities || []);
      setAllHostels(hostelsRes?.data?.hostels || []);
      setAllCenters(centersRes?.data?.centers || []);
    } catch (error) {
      console.error('Failed to fetch data for allocation', error);
    }
  };

  const fetchHostelDetails = async () => {
    try {
      setLoading(true);
      const response = await hostelAPI.getDetails(id);
      setHostelData(response.data);
    } catch (error) {
      toast.error('Failed to fetch hostel details');
      console.error(error);
      navigate('/hostels');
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

  const handleCreateMess = async (data) => {
    try {
      // Map form fields to model fields
      const messData = {
        messName: data.messName,
        addresses: data.location || data.addresses,
        center: hostelData.hostel.center._id, // Use hostel's center
        hostel: id, // Always set to current hostel
        capacity: data.seatingCapacity || data.capacity,
        monthlyFee: data.monthlyFee,
        status: data.isActive ? 'ACTIVE' : 'INACTIVE'
      };
      await messAPI.create(messData);
      toast.success('Mess facility created successfully');
      setShowMessForm(false);
      fetchHostelDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to create mess facility');
    }
  };

  const handleAllocateMess = async () => {
    if (!selectedMess) return;
    try {
      await messAPI.update(selectedMess._id, { hostel: id });
      toast.success('Mess facility allocated to hostel successfully');
      setShowAllocateMess(false);
      setSelectedMess(null);
      fetchHostelDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to allocate mess facility');
    }
  };

  const handleRemoveMess = async () => {
    if (!messToRemove) return;
    try {
      // Remove allocation by setting hostel to null (unallocated)
      await messAPI.update(messToRemove._id, { hostel: null });
      toast.success('Mess facility unallocated from hostel successfully');
      setShowRemoveMess(false);
      setMessToRemove(null);
      fetchHostelDetails();
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to remove mess facility');
    }
  };

  const handleAddAmenity = async () => {
    if (!newAmenity.trim()) return;
    
    const currentAmenities = hostelData.hostel.additionalDetails?.amenities || [];
    if (currentAmenities.includes(newAmenity.trim())) {
      toast.error('This amenity already exists');
      return;
    }

    try {
      const updatedAmenities = [...currentAmenities, newAmenity.trim()];
      await hostelAPI.update(id, {
        additionalDetails: {
          ...hostelData.hostel.additionalDetails,
          amenities: updatedAmenities
        }
      });
      toast.success('Amenity added successfully');
      setNewAmenity('');
      fetchHostelDetails();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to add amenity');
    }
  };

  const handleRemoveAmenity = async (amenity) => {
    try {
      const currentAmenities = hostelData.hostel.additionalDetails?.amenities || [];
      const updatedAmenities = currentAmenities.filter(a => a !== amenity);
      await hostelAPI.update(id, {
        additionalDetails: {
          ...hostelData.hostel.additionalDetails,
          amenities: updatedAmenities
        }
      });
      toast.success('Amenity removed successfully');
      fetchHostelDetails();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to remove amenity');
    }
  };

  // Get messes not allocated to this hostel but in the same center (including unallocated ones)
  const unallocatedMesses = allMesses.filter(
    (m) => m.center?._id === hostelData?.hostel?.center?._id && 
           (m.hostel?._id !== id || !m.hostel)
  );

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!hostelData) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500 text-lg">Hostel not found</p>
      </div>
    );
  }

  const { hostel, statistics, data } = hostelData;
  const amenities = hostel.additionalDetails?.amenities || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/hostels')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{hostel.name}</h1>
            <p className="text-gray-600 mt-1">Hostel Details & Overview</p>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
              <p className="text-sm text-gray-600 mb-1">Students</p>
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
              <p className="text-sm text-gray-600 mb-1">Occupancy</p>
              <p className="text-2xl font-bold text-gray-900">
                {hostel.occupancy || 0}/{hostel.capacity || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Bed className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Occupancy Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {statistics.occupancyRate || 0}%
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Hostel Information */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Hotel className="w-5 h-5 text-green-600" />
          Hostel Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Center</p>
              <p className="font-medium text-gray-900">
                {hostel.center.centerName} - {hostel.center.city}, {hostel.center.state}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Type</p>
              <p className="font-medium text-gray-900">{hostel.type}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 md:col-span-2">
            <MapPin className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Address</p>
              <p className="font-medium text-gray-900">{hostel.address}</p>
            </div>
          </div>
          {hostel.additionalDetails?.contactPerson && (
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Contact Person</p>
                <p className="font-medium text-gray-900">
                  {hostel.additionalDetails.contactPerson}
                </p>
              </div>
            </div>
          )}
          {hostel.additionalDetails?.contactPhone && (
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Contact Phone</p>
                <p className="font-medium text-gray-900">
                  {hostel.additionalDetails.contactPhone}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Students Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            Students ({data.students?.length || 0})
          </h2>
        </div>
        {(!data.students || data.students.length === 0) ? (
          <p className="text-sm text-gray-500">No students allocated to this hostel yet.</p>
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
                    Mess
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Admission Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.students.map((student) => (
                  <tr key={student._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-indigo-600">
                      {student.rscNumber || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {student.studentName || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {student.mess?.messName || 'Not assigned'}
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

      {/* Amenities Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Check className="w-5 h-5 text-purple-600" />
            Facilities & Amenities ({amenities.length})
          </h2>
          <button
            onClick={() => setShowAmenitiesModal(true)}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Manage Amenities
          </button>
        </div>
        {amenities.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No amenities added yet</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {amenities.map((amenity) => (
              <span
                key={amenity}
                className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
              >
                {amenity}
              </span>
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
                  Remove from Hostel
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add New Mess Modal */}
      <Modal
        isOpen={showMessForm}
        onClose={() => setShowMessForm(false)}
        title="Add New Mess Facility"
        size="lg"
      >
        <MessForm
          initialData={{ 
            center: hostel.center._id,
            hostel: id 
          }}
          centers={[hostel.center]}
          hostels={[hostel]}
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
        title="Allocate Existing Mess Facility to Hostel"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Select a mess facility to allocate to <strong>{hostel.name}</strong>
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
                        {mess.hostel && ` • Currently: ${mess.hostel.name}`}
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

      {/* Manage Amenities Modal */}
      <Modal
        isOpen={showAmenitiesModal}
        onClose={() => {
          setShowAmenitiesModal(false);
          setNewAmenity('');
        }}
        title="Manage Facilities & Amenities"
        size="md"
      >
        <div className="space-y-4">
          {/* Add New Amenity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add New Facility/Amenity
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newAmenity}
                onChange={(e) => setNewAmenity(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddAmenity();
                  }
                }}
                className="input flex-1"
                placeholder="Enter facility name (e.g., Swimming Pool)"
              />
              <button
                onClick={handleAddAmenity}
                className="btn-primary"
                disabled={!newAmenity.trim()}
              >
                Add
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Press Enter or click Add to add a new facility
            </p>
          </div>

          {/* Quick Add Common Amenities */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quick Add Common Facilities
            </label>
            <div className="flex flex-wrap gap-2">
              {availableAmenities
                .filter(a => !amenities.includes(a))
                .map((amenity) => (
                  <button
                    key={amenity}
                    onClick={() => {
                      setNewAmenity(amenity);
                      setTimeout(() => handleAddAmenity(), 100);
                    }}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-sm transition-colors"
                  >
                    + {amenity}
                  </button>
                ))}
            </div>
          </div>

          {/* Current Amenities */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Facilities ({amenities.length})
            </label>
            {amenities.length === 0 ? (
              <p className="text-gray-500 text-sm">No amenities added yet</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <span className="text-sm text-gray-900">{amenity}</span>
                    <button
                      onClick={() => handleRemoveAmenity(amenity)}
                      className="p-1 hover:bg-red-100 rounded text-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={() => {
                setShowAmenitiesModal(false);
                setNewAmenity('');
              }}
              className="btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Remove Mess Confirmation */}
      <ConfirmDialog
        isOpen={showRemoveMess}
        onClose={() => {
          setShowRemoveMess(false);
          setMessToRemove(null);
        }}
        onConfirm={handleRemoveMess}
        title="Unallocate Mess Facility from Hostel"
        message={`Are you sure you want to unallocate "${messToRemove?.messName}" from this hostel? The mess will remain in the center but unallocated to any hostel.`}
        confirmText="Unallocate"
      />
    </div>
  );
};

export default HostelDetail;

