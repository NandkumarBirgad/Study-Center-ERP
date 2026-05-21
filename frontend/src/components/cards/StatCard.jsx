import React from 'react';

const StatCard = ({ title, value, icon: Icon, gradient, trend, subtitle }) => {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${gradient || 'bg-blue-50'}`}>
        {Icon && <Icon className="w-6 h-6 text-white" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide truncate">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {trend !== undefined && (
          <p className="text-xs mt-1 text-gray-500">
            <span className={`font-semibold ${trend >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
            {' '}vs last month
          </p>
        )}
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
};

export default StatCard;