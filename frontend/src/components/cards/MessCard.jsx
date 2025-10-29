import React from 'react';
import { UtensilsCrossed, MapPin, Users, IndianRupee } from 'lucide-react';

const MessCard = ({ mess, onView, onEdit }) => {
  const statusColor =
    mess.status === 'ACTIVE'
      ? 'bg-green-100 text-green-700'
      : 'bg-gray-100 text-gray-700';

  return (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
          <UtensilsCrossed className="w-6 h-6 text-orange-600" />
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor}`}>
          {mess.status || 'INACTIVE'}
        </span>
      </div>

      {/* Mess Name */}
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {mess.messName}
      </h3>

      {/* Details */}
      <div className="space-y-2 mb-4">
        {mess.addresses && (
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="w-4 h-4 mr-2" />
            {mess.addresses}
          </div>
        )}
        {mess.center?.centerName && (
          <div className="flex items-center text-sm text-gray-600">
            <Users className="w-4 h-4 mr-2" />
            {mess.center.centerName}
          </div>
        )}
        {mess.hostel?.name && (
          <div className="flex items-center text-sm text-gray-600">
            <UtensilsCrossed className="w-4 h-4 mr-2" />
            {mess.hostel.name}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t border-gray-100">
        <div>
          <p className="text-xs text-gray-500">Capacity</p>
          <p className="text-lg font-semibold text-gray-900">
            {mess.capacity || 0}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Monthly Fee</p>
          <div className="flex items-center">
            <IndianRupee className="w-4 h-4 text-green-600" />
            <p className="text-lg font-semibold text-green-600 ml-1">
              {mess.monthlyFee || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => onView(mess)}
          className="flex-1 px-3 py-2 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors text-sm font-medium"
        >
          View
        </button>
        <button
          onClick={() => onEdit(mess)}
          className="flex-1 px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
        >
          Edit
        </button>
      </div>
    </div>
  );
};

export default MessCard;
