import React from 'react';
import { Hotel, MapPin, Users, Bed } from 'lucide-react';

const HostelCard = ({ hostel, onView, onEdit, onDelete }) => {
  const getTypeColor = (type) => {
    switch (type) {
      case 'Boys':
        return 'bg-blue-100 text-blue-700';
      case 'Girls':
        return 'bg-pink-100 text-pink-700';
      case 'Co-ed':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
          <Hotel className="w-6 h-6 text-green-600" />
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(hostel.type)}`}>
          {hostel.type}
        </span>
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {hostel.hostelName}
      </h3>

      <div className="space-y-2 mb-4">
        {hostel.address && (
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="w-4 h-4 mr-2" />
            {hostel.address}
          </div>
        )}
        {hostel.center && (
          <div className="flex items-center text-sm text-gray-600">
            <Users className="w-4 h-4 mr-2" />
            {hostel.center.centerName}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-sm mb-4 pt-4 border-t border-gray-100">
        <div className="flex items-center text-gray-600">
          <Bed className="w-4 h-4 mr-1" />
          <span>Capacity: {hostel.capacity || 0}</span>
        </div>
        <span className="font-semibold text-gray-900">
          {hostel.occupancy || 0}/{hostel.capacity || 0}
        </span>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onView(hostel)}
          className="flex-1 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
        >
          View
        </button>
        <button
          onClick={() => onEdit(hostel)}
          className="flex-1 px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
        >
          Edit
        </button>
      </div>
    </div>
  );
};

export default HostelCard;