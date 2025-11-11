import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import UserCard from '../../components/cards/UserCard';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadSpinner';
import UserForm from '../../components/forms/UserForms';
import { userAPI, centerAPI } from '../../api';
import toast from 'react-hot-toast';

const UsersList = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterCenter, setFilterCenter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersData, centersData] = await Promise.all([
        userAPI.getAll(),
        centerAPI.getAll(),
      ]);
      console.log(usersData)
      console.log(centersData)
      setUsers(usersData?.data?.users);
      setCenters(centersData?.data?.centers);
    } catch (error) {
      toast.error('Failed to fetch users');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    try {
      await userAPI.create(data);
      toast.success('User created successfully');
      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to create user');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await userAPI.update(selectedUser._id, data);
      toast.success('User updated successfully');
      setShowForm(false);
      setSelectedUser(null);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to update user');
    }
  };

  const handleDelete = async () => {
    try {
      await userAPI.delete(selectedUser._id);
      toast.success('User deleted successfully');
      setShowDeleteDialog(false);
      setSelectedUser(null);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = filterRole === 'all' || user.role === filterRole;

    const matchesCenter =
      filterCenter === 'all' || user.center?._id === filterCenter;

    return matchesSearch && matchesRole && matchesCenter;
  });

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-600 mt-1">Manage system users and permissions</p>
        </div>
        <button
          onClick={() => {
            setSelectedUser(null);
            setShowForm(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Total Users</p>
          <p className="text-2xl font-bold text-gray-900">{users.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Admins</p>
          <p className="text-2xl font-bold text-purple-600">
            {users.filter((u) => u.role === 'Admin').length}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Managers</p>
          <p className="text-2xl font-bold text-blue-600">
            {users.filter((u) => u.role === 'Manager').length}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Staff</p>
          <p className="text-2xl font-bold text-green-600">
            {users.filter((u) => u.role === 'Staff').length}
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <input
              type="search"
              placeholder="Search users by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="input"
          >
            <option value="all">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
            <option value="Staff">Staff</option>
          </select>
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

      {/* Users Grid */}
      {filteredUsers.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">No users found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <UserCard
              key={user._id}
              user={user}
              onView={(u) => navigate(`/users/${u._id}`)}
              onEdit={(u) => {
                setSelectedUser(u);
                setShowForm(true);
              }}
              onDelete={(u) => {
                setSelectedUser(u);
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
          setSelectedUser(null);
        }}
        title={selectedUser ? 'Edit User' : 'Add New User'}
        size="lg"
      >
        <UserForm
          initialData={selectedUser}
          centers={centers}
          onSubmit={selectedUser ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setSelectedUser(null);
          }}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedUser(null);
        }}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete ${selectedUser?.firstName} ${selectedUser?.lastName}? This action cannot be undone.`}
      />
    </div>
  );
};

export default UsersList;