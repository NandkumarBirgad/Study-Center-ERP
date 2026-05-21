import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';

const statusBadge = {
  Active: 'badge-green',
  Graduated: 'badge-blue',
  Inactive: 'badge-gray',
};

const StudentCard = ({ student, onView, onEdit }) => {
  const name = student.fullName || student.studentName || 'Student';
  const initials = name.charAt(0).toUpperCase();
  const mobile = student.mobile || student.mobileNumber;
  const centerName = student.centerId?.name || student.center?.centerName || student.center?.name;
  const rsc = student.applicationId || student.rscNumber;
  const isScholarship = student.scholarshipStatus === 'Scholarship';
  const isActive = student.isActive !== false;

  return (
    <div className="card hover:shadow-md transition-shadow cursor-pointer" onClick={() => onView(student)}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center text-sm font-bold flex-shrink-0 ${isScholarship ? 'bg-yellow-500' : 'bg-violet-600'}`}>
            {initials}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 leading-tight">{name}</h3>
            <p className="text-xs text-[#1a6fdf] font-medium mt-0.5">RSC: {rsc || 'N/A'}</p>
            {student.prn && (
              <p className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded mt-1 inline-block">{student.prn}</p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={isActive ? 'badge-green' : 'badge-gray'}>{isActive ? 'Active' : 'Inactive'}</span>
          {isScholarship && <span className="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full font-medium">Scholar</span>}
        </div>
      </div>

      <div className="space-y-1.5 mb-4 border-t border-gray-100 pt-3">
        {mobile && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <span>{mobile}</span>
          </div>
        )}
        {centerName && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <span>{centerName}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-1" onClick={e => e.stopPropagation()}>
        <button onClick={() => onView(student)} className="btn-primary flex-1 justify-center !py-1.5 text-xs">
          View Profile
        </button>
        <button onClick={() => onEdit(student)} className="btn-secondary flex-1 justify-center !py-1.5 text-xs">
          Edit
        </button>
      </div>
    </div>
  );
};

export default StudentCard;
