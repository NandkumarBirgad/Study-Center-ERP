import React from 'react';
import { User, Phone, Mail, MapPin } from 'lucide-react';

const StudentCard = ({ student, onView, onEdit }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
          <User className="w-6 h-6 text-purple-600" />
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            student.status === 'Active'
              ? 'bg-green-100 text-green-700'
              : student.status === 'Graduated'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          {student.status}
        </span>
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-1">
        {student.studentName}
      </h3>
      <p className="text-sm text-indigo-600 font-medium mb-4">
        RSC: {student.rscNumber || 'N/A'}
      </p>

      <div className="space-y-2 mb-4">
        {student.mobileNumber && (
          <div className="flex items-center text-sm text-gray-600">
            <Phone className="w-4 h-4 mr-2" />
            {student.mobileNumber}
          </div>
        )}
        {student.email && (
          <div className="flex items-center text-sm text-gray-600">
            <Mail className="w-4 h-4 mr-2" />
            {student.email}
          </div>
        )}
        {student.center && (
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="w-4 h-4 mr-2" />
            {student.center.centerName}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onView(student)}
          className="flex-1 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors text-sm font-medium"
        >
          View Profile
        </button>
        <button
          onClick={() => onEdit(student)}
          className="flex-1 px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
        >
          Edit
        </button>
      </div>
    </div>
  );
};

export default StudentCard;
