import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Filter } from 'lucide-react';
import HostelCard from '../../components/cards/HostelCard';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadSpinner';
import HostelForm from '../../components/forms/HostelForm';
import { hostelAPI, centerAPI } from '../../api';
import toast from 'react-hot-toast';

const HostelsList = () => {
  const navigate = useNavigate();
  const [hostels, setHostels] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCenter, setFilterCenter] = useState('all');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);
  useEffect(() => {
  console.log('Hostels state updated:', hostels);
}, [hostels]);
  const fetchData = async () => {
    try {
      setLoading(true);
      const [hostelsData, centersData] = await Promise.all([
        hostelAPI.getAll(),
        centerAPI.getAll(),
      ]);
    
      setHostels(hostelsData?.data?.hostels);
      
      setCenters(centersData?.data?.centers);
    } catch (error) {
      toast.error('Failed to fetch hostels');
      console.error(error);
    } finally {
      setLoading(false);
      console.log(hostels);
    }
  };

  const handleCreate = async (data) => {
    try {
      await hostelAPI.create(data);
      toast.success('Hostel created successfully');
      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to create hostel');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await hostelAPI.update(selectedHostel._id, data);
      toast.success('Hostel updated successfully');
      setShowForm(false);
      setSelectedHostel(null);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to update hostel');
    }
  };

  const handleDelete = async () => {
    try {
      await hostelAPI.delete(selectedHostel._id);
      toast.success('Hostel deleted successfully');
      setShowDeleteDialog(false);
      setSelectedHostel(null);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to delete hostel');
    }
  };

  const filteredHostels = hostels.filter((hostel) => {
    const matchesSearch =
      hostel.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hostel.address?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCenter =
      filterCenter === 'all' || hostel.center?._id === filterCenter;

    const matchesType =
      filterType === 'all' || hostel.type === filterType;

    return matchesSearch && matchesCenter && matchesType;
  });

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hostels</h1>
          <p className="text-gray-600 mt-1">Manage hostel facilities</p>
        </div>
        <button
          onClick={() => {
            setSelectedHostel(null);
            setShowForm(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Hostel
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Total Hostels</p>
          <p className="text-2xl font-bold text-gray-900">{hostels.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Boys Hostels</p>
          <p className="text-2xl font-bold text-blue-600">
            {hostels.filter((h) => h.type === 'Boys').length}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Girls Hostels</p>
          <p className="text-2xl font-bold text-pink-600">
            {hostels.filter((h) => h.type === 'Girls').length}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Total Capacity</p>
          <p className="text-2xl font-bold text-green-600">
            {hostels.reduce((sum, h) => sum + (h.capacity || 0), 0)}
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <input
              type="search"
              placeholder="Search hostels by name or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
            />
          </div>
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
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="input"
          >
            <option value="all">All Types</option>
            <option value="Boys">Boys</option>
            <option value="Girls">Girls</option>
            <option value="Co-ed">Co-ed</option>
          </select>
        </div>
      </div>

      {/* Hostels Grid */}
      {filteredHostels.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">No hostels found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHostels.map((hostel) => (
            <HostelCard
              key={hostel._id}
              hostel={hostel}
              onView={(h) => navigate(`/hostels/${h._id}`)}
              onEdit={(h) => {
                setSelectedHostel(h);
                setShowForm(true);
              }}
              onDelete={(h) => {
                setSelectedHostel(h);
                setShowDeleteDialog(true);
              }}
            />
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setSelectedHostel(null);
        }}
        title={selectedHostel ? 'Edit Hostel' : 'Add New Hostel'}
        size="lg"
      >
        <HostelForm
          initialData={selectedHostel}
          centers={centers}
          onSubmit={selectedHostel ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setSelectedHostel(null);
          }}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedHostel(null);
        }}
        onConfirm={handleDelete}
        title="Delete Hostel"
        message={`Are you sure you want to delete "${selectedHostel?.hostelName}"? This action cannot be undone.`}
      />
    </div>
  );
};

export default HostelsList;