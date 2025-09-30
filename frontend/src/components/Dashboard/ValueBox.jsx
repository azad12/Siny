import React from 'react';
import { formatIndian } from '../../mockData';

const ValueBox = ({ title, value, icon: Icon, color = 'blue', isAmount = false }) => {
  const colorClasses = {
    blue: 'bg-blue-500 border-blue-600',
    green: 'bg-green-500 border-green-600',
    yellow: 'bg-yellow-500 border-yellow-600',
    red: 'bg-red-500 border-red-600',
    purple: 'bg-purple-500 border-purple-600',
    orange: 'bg-orange-500 border-orange-600',
    teal: 'bg-teal-500 border-teal-600'
  };

  const displayValue = isAmount ? formatIndian(value) : (value || 0);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-slate-600 truncate mb-1">
              {title}
            </h3>
            <p className="text-2xl font-bold text-slate-900 truncate">
              {displayValue}
            </p>
          </div>
          <div className={`w-12 h-12 rounded-lg ${colorClasses[color]} flex items-center justify-center text-white shadow-sm flex-shrink-0 ml-4`}>
            {Icon && <Icon className="w-6 h-6" />}
          </div>
        </div>
      </div>
      
      {/* Bottom accent bar */}
      <div className={`h-1 ${colorClasses[color]}`}></div>
    </div>
  );
};

export default ValueBox;