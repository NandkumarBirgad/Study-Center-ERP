import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Building2 } from 'lucide-react';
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
      setCenters(data?.data?.data || []);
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

  const filteredCenters = (centers || []).filter((center) =>
    center?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    center?.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    center?.state?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Centers</h1>
          <p className="page-subtitle">Manage all training centers across locations</p>
        </div>
        <button onClick={() => { setSelectedCenter(null); setShowForm(true); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Center
        </button>
      </div>

      <div className="filter-bar">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="search" placeholder="Search centers by name, city, or state…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input pl-9 !py-1.5" />
        </div>
        <span className="text-sm text-gray-500 flex-shrink-0">{filteredCenters.length} centers</span>
      </div>

      {/* Centers Grid */}
      {filteredCenters.length === 0 ? (
        <div className="card py-16">
          <div className="empty-state">
            <div className="empty-state-icon"><Building2 className="w-6 h-6" /></div>
            <p className="text-sm font-medium text-gray-700">No centers found</p>
            <p className="text-xs text-gray-400 mt-1">{searchQuery ? 'Try adjusting your search' : 'Click "Add Center" to create one'}</p>
          </div>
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