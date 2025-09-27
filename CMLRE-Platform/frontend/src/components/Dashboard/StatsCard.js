import React from 'react';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/20/solid';

const StatsCard = ({ stat }) => {
  const { name, value, icon: Icon, color, bgColor, change, changeType } = stat;

  return (
    <div className="card-hover">
      <div className="flex items-center">
        <div className={`flex-shrink-0 p-3 rounded-lg ${bgColor}`}>
          <Icon className={`h-6 w-6 ${color}`} aria-hidden="true" />
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-500">{name}</p>
          <div className="flex items-baseline">
            <p className="text-2xl font-semibold text-gray-900">
              {typeof value === 'number' ? value.toLocaleString() : value}
            </p>
            {change && (
              <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                changeType === 'positive' ? 'text-green-600' : 'text-red-600'
              }`}>
                {changeType === 'positive' ? (
                  <ArrowUpIcon className="h-3 w-3 flex-shrink-0 self-center" />
                ) : (
                  <ArrowDownIcon className="h-3 w-3 flex-shrink-0 self-center" />
                )}
                <span className="sr-only">
                  {changeType === 'positive' ? 'Increased' : 'Decreased'} by
                </span>
                {change}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
