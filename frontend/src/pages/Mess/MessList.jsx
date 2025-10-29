import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import MessCard from '../../components/cards/MessCard';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadSpinner';
import MessForm from '../../components/forms/MessForm';
import { messAPI, centerAPI, hostelAPI } from '../../api';
import toast from 'react-hot-toast';

const MessList = () => {
  const navigate = useNavigate();
  const [messList, setMessList] = useState([]);
  const [centers, setCenters] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedMess, setSelectedMess] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCenter, setFilterCenter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [messData, centersData, hostelsData] = await Promise.all([
        messAPI.getAll(),
        centerAPI.getAll(),
        hostelAPI.getAll(),
      ]);
      console.log(messData)
      setMessList(messData?.data?.messFacilities);
      setCenters(centersData?.data?.centers);
      setHostels(hostelsData?.data?.hostels);
    } catch (error) {
      toast.error('Failed to fetch mess facilities');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      await messAPI.create(data);
      toast.success('Mess facility created successfully');
      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to create mess facility');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await messAPI.update(selectedMess._id, data);
      toast.success('Mess facility updated successfully');
      setShowForm(false);
      setSelectedMess(null);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to update mess facility');
    }
  };

  const handleDelete = async () => {
    try {
      await messAPI.delete(selectedMess._id);
      toast.success('Mess facility deleted successfully');
      setShowDeleteDialog(false);
      setSelectedMess(null);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to delete mess facility');
    }
  };

  const filteredMess = messList.filter((mess) => {
    const matchesSearch =
      mess.messName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mess.location?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCenter =
      filterCenter === 'all' || mess.center?._id === filterCenter;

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
          <h1 className="text-3xl font-bold text-gray-900">Mess Facilities</h1>
          <p className="text-gray-600 mt-1">Manage mess and dining facilities</p>
        </div>
        <button
          onClick={() => {
            setSelectedMess(null);
            setShowForm(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Mess
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Total Mess Facilities</p>
          <p className="text-2xl font-bold text-gray-900">{messList.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Total Capacity</p>
          <p className="text-2xl font-bold text-orange-600">
            {messList.reduce((sum, m) => sum + (m.seatingCapacity || 0), 0)}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Avg Monthly Fee</p>
          <p className="text-2xl font-bold text-green-600">
            ₹{Math.round(
              messList.reduce((sum, m) => sum + (m.monthlyFee || 0), 0) /
                (messList.length || 1)
            )}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Active Today</p>
          <p className="text-2xl font-bold text-blue-600">
            {messList.filter((m) => m.isActive).length}
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <input
              type="search"
              placeholder="Search mess facilities..."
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
        </div>
      </div>

      {/* Mess Grid */}
      {filteredMess.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">No mess facilities found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMess.map((mess) => (
            <MessCard
              key={mess._id}
              mess={mess}
              onView={(m) => navigate(`/mess/${m._id}`)}
              onEdit={(m) => {
                setSelectedMess(m);
                setShowForm(true);
              }}
              onDelete={(m) => {
                setSelectedMess(m);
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
          setSelectedMess(null);
        }}
        title={selectedMess ? 'Edit Mess Facility' : 'Add New Mess Facility'}
        size="lg"
      >
        <MessForm
          initialData={selectedMess}
          centers={centers}
          hostels={hostels}
          onSubmit={selectedMess ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setSelectedMess(null);
          }}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedMess(null);
        }}
        onConfirm={handleDelete}
        title="Delete Mess Facility"
        message={`Are you sure you want to delete "${selectedMess?.messName}"? This action cannot be undone.`}
      />
    </div>
  );
};

export default MessList;