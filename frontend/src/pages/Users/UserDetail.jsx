import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  ArrowLeft,
  Building2,
  Edit,
  Shield,
  Calendar
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadSpinner';
import Modal from '../../components/common/Modal';
import { userAPI } from '../../api';
import UserForms from '../../components/forms/UserForms';
import toast from 'react-hot-toast';

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getDetails(id);
      setUserData(response.data);
    } catch (error) {
      toast.error('Failed to fetch user details');
      console.error(error);
      navigate('/users');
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

  const getRoleColor = (role) => {
    const colors = {
      ADMIN: 'bg-red-100 text-red-700',
      ACCOUNTANT: 'bg-blue-100 text-blue-700',
      STAFF: 'bg-green-100 text-green-700',
      CENTER_ADMIN: 'bg-purple-100 text-purple-700',
      DONOR: 'bg-orange-100 text-orange-700'
    };
    return colors[role] || 'bg-gray-100 text-gray-700';
  };

  const handleUpdateUser = async (data) => {
    try {
      await userAPI.update(id, data);
      toast.success('User updated successfully');
      setShowEditForm(false);
      fetchUserDetails();
    } catch (error) {
      toast.error(error.response?.data?.error || error.message || 'Failed to update user');
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!userData) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500 text-lg">User not found</p>
      </div>
    );
  }

  const { user } = userData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/users')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-gray-600 mt-1">User Details & Overview</p>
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
              <p className="text-sm text-gray-600 mb-1">Role</p>
              <p className="text-lg font-bold text-gray-900">{user.role || 'N/A'}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Email</p>
              <p className="text-sm font-bold text-gray-900 truncate">{user.email || 'N/A'}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Mail className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Created</p>
              <p className="text-sm font-bold text-gray-900">
                {formatDate(user.createdAt)}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* User Information */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-purple-600" />
          User Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Full Name</p>
              <p className="font-medium text-gray-900">
                {user.firstName} {user.lastName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-medium text-gray-900">{user.email || 'N/A'}</p>
            </div>
          </div>
          {user.phone && (
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="font-medium text-gray-900">{user.phone}</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Role</p>
              <span className={`px-2 py-1 rounded text-sm font-medium ${getRoleColor(user.role)}`}>
                {user.role || 'N/A'}
              </span>
            </div>
          </div>
          {user.center && (
            <div className="flex items-center gap-3 md:col-span-2">
              <Building2 className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Center</p>
                <p className="font-medium text-gray-900">
                  {user.center.centerName} - {user.center.city}, {user.center.state}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit User Modal */}
      <Modal
        isOpen={showEditForm}
        onClose={() => setShowEditForm(false)}
        title="Edit User"
        size="lg"
      >
        <UserForms
          initialData={user}
          centers={user.center ? [user.center] : []}
          onSubmit={handleUpdateUser}
          onCancel={() => setShowEditForm(false)}
        />
      </Modal>
    </div>
  );
};

export default UserDetail;

