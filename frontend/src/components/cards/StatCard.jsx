import React from 'react';

const StatCard = ({ title, value, icon: Icon, gradient, trend }) => {
  return (
    <div className={`bg-gradient-to-br ${gradient} rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-shadow`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/80 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
          {trend && (
            <p className="text-sm mt-2 text-white/90">
              <span className={trend > 0 ? 'text-green-200' : 'text-red-200'}>
                {trend > 0 ? '+' : ''}{trend}%
              </span>{' '}
              from last month
            </p>
          )}
        </div>
        <Icon className="w-12 h-12 opacity-80" />
      </div>
    </div>
  );
};

export default StatCard;