import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Filter } from 'lucide-react';
import CenterCard from '../../components/cards/CentreCard';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadSpinner';
import CenterForm from '../../components/forms/CenterForm';
import { centerAPI } from '../../api';
import toast from 'react-hot-toast';

const CentersList = () => {
  const navigate = useNavigate();
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchCenters();
  }, []);

  const fetchCenters = async () => {
    try {
      setLoading(true);
      const data = await centerAPI.getAll();
      console.log(data)
      setCenters(data?.data?.centers);
    } catch (error) {
      toast.error('Failed to fetch centers');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      await centerAPI.create(data);
      toast.success('Center created successfully');
      setShowForm(false);
      fetchCenters();
    } catch (error) {
      toast.error(error.message || 'Failed to create center');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await centerAPI.update(selectedCenter._id, data);
      toast.success('Center updated successfully');
      setShowForm(false);
      setSelectedCenter(null);
      fetchCenters();
    } catch (error) {
      toast.error(error.message || 'Failed to update center');
    }
  };

  const handleDelete = async () => {
    try {
      await centerAPI.delete(selectedCenter._id);
      toast.success('Center deleted successfully');
      setShowDeleteDialog(false);
      setSelectedCenter(null);
      fetchCenters();
    } catch (error) {
      toast.error(error.message || 'Failed to delete center');
    }
  };

  const handleView = (center) => {
    navigate(`/centers/${center._id}`);
  };

  const handleEdit = (center) => {
    setSelectedCenter(center);
    setShowForm(true);
  };

  const handleDeleteClick = (center) => {
    setSelectedCenter(center);
    setShowDeleteDialog(true);
  };

  const filteredCenters = centers.filter((center) =>
    center.centerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    center.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    center.state?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Centers</h1>
          <p className="text-gray-600 mt-1">Manage all training centers</p>
        </div>
        <button
          onClick={() => {
            setSelectedCenter(null);
            setShowForm(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Center
        </button>
      </div>

      {/* Search & Filter */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <input
              type="search"
              placeholder="Search centers by name, city, or state..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
            />
          </div>
          <button className="btn-secondary flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter
          </button>
        </div>
      </div>

      {/* Centers Grid */}
      {filteredCenters.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">No centers found</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchQuery ? 'Try adjusting your search' : 'Click "Add Center" to create one'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCenters.map((center) => (
            <CenterCard
              key={center._id}
              center={center}
              onView={handleView}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setSelectedCenter(null);
        }}
        title={selectedCenter ? 'Edit Center' : 'Add New Center'}
        size="lg"
      >
        <CenterForm
          initialData={selectedCenter}
          onSubmit={selectedCenter ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setSelectedCenter(null);
          }}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedCenter(null);
        }}
        onConfirm={handleDelete}
        title="Delete Center"
        message={`Are you sure you want to delete "${selectedCenter?.centerName}"? This action cannot be undone.`}
      />
    </div>
  );
};

export default CentersList;