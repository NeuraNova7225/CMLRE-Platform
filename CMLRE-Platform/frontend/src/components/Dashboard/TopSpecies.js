import React from 'react';
import { Link } from 'react-router-dom';
import { BeakerIcon } from '@heroicons/react/24/outline';

const TopSpecies = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-6">
        <BeakerIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No species data</h3>
        <p className="mt-1 text-sm text-gray-500">
          Species occurrence data will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {data.slice(0, 10).map((species, index) => (
        <div key={species.scientific_name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 bg-marine-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-marine-600">
                  {index + 1}
                </span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {species.scientific_name}
              </p>
              {species.common_name && (
                <p className="text-xs text-gray-500 truncate">
                  {species.common_name}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-900">
              {species.occurrence_count}
            </span>
            <span className="text-xs text-gray-500">occurrences</span>
          </div>
        </div>
      ))}
      
      {data.length > 10 && (
        <div className="text-center pt-4">
          <Link
            to="/species"
            className="text-sm text-marine-600 hover:text-marine-500 font-medium"
          >
            View all species →
          </Link>
        </div>
      )}
    </div>
  );
};

export default TopSpecies;
