import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { 
  FolderIcon, 
  DocumentTextIcon,
  BeakerIcon,
  GlobeAltIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';

const RecentActivity = ({ data = [] }) => {
  const getIcon = (dataType) => {
    switch (dataType) {
      case 'oceanographic':
        return GlobeAltIcon;
      case 'taxonomic':
        return BeakerIcon;
      case 'otolith':
        return CpuChipIcon;
      case 'edna':
        return CpuChipIcon;
      case 'molecular':
        return CpuChipIcon;
      default:
        return DocumentTextIcon;
    }
  };

  const getColor = (dataType) => {
    switch (dataType) {
      case 'oceanographic':
        return 'text-blue-600 bg-blue-100';
      case 'taxonomic':
        return 'text-green-600 bg-green-100';
      case 'otolith':
        return 'text-purple-600 bg-purple-100';
      case 'edna':
        return 'text-orange-600 bg-orange-100';
      case 'molecular':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-6">
        <FolderIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No recent activity</h3>
        <p className="mt-1 text-sm text-gray-500">
          New dataset uploads will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul role="list" className="-mb-8">
        {data.map((activity, activityIdx) => {
          const Icon = getIcon(activity.data_type);
          const colorClasses = getColor(activity.data_type);
          
          return (
            <li key={activity.id}>
              <div className="relative pb-8">
                {activityIdx !== data.length - 1 ? (
                  <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                    aria-hidden="true"
                  />
                ) : null}
                <div className="relative flex space-x-3">
                  <div>
                    <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${colorClasses}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                    <div>
                      <p className="text-sm text-gray-500">
                        <Link
                          to={`/datasets/${activity.id}`}
                          className="font-medium text-gray-900 hover:text-marine-600"
                        >
                          {activity.title}
                        </Link>
                        {' '}was uploaded
                      </p>
                      <div className="mt-1 flex items-center space-x-2 text-xs text-gray-400">
                        <span className="capitalize">{activity.data_type}</span>
                        <span>•</span>
                        <span>
                          {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right text-sm whitespace-nowrap text-gray-500">
                      by {activity.uploaded_by || 'Unknown'}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default RecentActivity;
