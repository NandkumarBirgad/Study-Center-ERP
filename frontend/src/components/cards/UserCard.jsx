import React from 'react';
import { User, Mail, Phone, MapPin } from 'lucide-react';

const UserCard = ({ user, onView, onEdit, onDelete }) => {
const getRoleColor = (role) => {
  switch (role) {
    case "ADMIN":
      return "bg-purple-100 text-purple-700";
    case "ACCOUNTANT":
      return "bg-amber-100 text-amber-700";
    case "STAFF":
      return "bg-green-100 text-green-700";
    case "CENTER_ADMIN":
      return "bg-blue-100 text-blue-700";
    case "DONOR":
      return "bg-pink-100 text-pink-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};


  return (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow flex flex-col justify-between h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
        <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
          <User className="w-6 h-6 text-indigo-600" />
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(
            user.role
          )}`}
        >
          {user.role}
        </span>
      </div>

      {/* Name */}
      <h3
        className="text-lg font-semibold text-gray-900 mb-2 truncate"
        title={`${user.firstName || ''} ${user.lastName || ''}`}
      >
        {user.firstName} {user.lastName}
      </h3>

      {/* Info */}
      <div className="space-y-2 mb-4 overflow-hidden">
        {user.email && (
          <div
            className="flex items-center text-sm text-gray-600 break-words"
            title={user.email}
          >
            <Mail className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>
        )}
        {user.phone && (
          <div
            className="flex items-center text-sm text-gray-600 break-words"
            title={user.phone}
          >
            <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate">{user.phone}</span>
          </div>
        )}
        {user.center && (
          <div
            className="flex items-center text-sm text-gray-600 break-words"
            title={user.center.centerName}
          >
            <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate">{user.center.centerName}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-auto">
        {onView && (
          <button
            onClick={() => onView(user)}
            className="flex-1 px-3 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium"
          >
            View
          </button>
        )}
        <button
          onClick={() => onEdit(user)}
          className="flex-1 px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(user)}
          className="flex-1 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default UserCard;
