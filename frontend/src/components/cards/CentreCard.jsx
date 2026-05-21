import React from 'react';
import { Building2, MapPin, Phone, Mail } from 'lucide-react';

const CenterCard = ({ center, onView, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
          <Building2 className="w-6 h-6 text-indigo-600" />
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          center.status === 'Active' 
            ? 'bg-green-100 text-green-700' 
            : 'bg-gray-100 text-gray-700'
        }`}>
          {center.status || 'Active'}
        </span>
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {center.name || center.centerName || 'Center'}
      </h3>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <MapPin className="w-4 h-4 mr-2" />
          {center.city || center.location || ''}{center.state ? `, ${center.state}` : ''}
        </div>
        {center.phone && (
          <div className="flex items-center text-sm text-gray-600">
            <Phone className="w-4 h-4 mr-2" />
            {center.phone}
          </div>
        )}
        {center.email && (
          <div className="flex items-center text-sm text-gray-600">
            <Mail className="w-4 h-4 mr-2" />
            {center.email}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-sm mb-4 pt-4 border-t border-gray-100">
        <span className="text-gray-600">Students</span>
        <span className="font-semibold text-gray-900">{center.studentCount || 0}</span>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onView(center)}
          className="flex-1 px-3 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium"
        >
          View
        </button>
        <button
          onClick={() => onEdit(center)}
          className="flex-1 px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
        >
          Edit
        </button>
      </div>
    </div>
  );
};

export default CenterCard;