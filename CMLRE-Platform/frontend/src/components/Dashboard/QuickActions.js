import React from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusIcon, 
  UploadIcon, 
  BeakerIcon, 
  ChartBarIcon,
  CpuChipIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

const QuickActions = () => {
  const { isScientist, isAdmin } = useAuth();

  const actions = [
    {
      name: 'Upload Dataset',
      href: '/datasets',
      icon: UploadIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      description: 'Upload new marine datasets',
      roles: ['scientist', 'admin']
    },
    {
      name: 'Search Species',
      href: '/species',
      icon: BeakerIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      description: 'Explore species database',
      roles: ['public', 'scientist', 'admin']
    },
    {
      name: 'View Visualizations',
      href: '/visualizations',
      icon: ChartBarIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      description: 'Interactive data visualizations',
      roles: ['public', 'scientist', 'admin']
    },
    {
      name: 'ML Tools',
      href: '/ml-tools',
      icon: CpuChipIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      description: 'AI-powered analysis tools',
      roles: ['scientist', 'admin']
    },
    {
      name: 'Admin Panel',
      href: '/admin',
      icon: DocumentTextIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      description: 'Platform administration',
      roles: ['admin']
    }
  ];

  const filteredActions = actions.filter(action => 
    action.roles.some(role => {
      if (role === 'admin') return isAdmin();
      if (role === 'scientist') return isScientist();
      return true; // public
    })
  );

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
        <PlusIcon className="h-5 w-5 text-gray-400" />
      </div>
      <div className="space-y-3">
        {filteredActions.map((action) => (
          <Link
            key={action.name}
            to={action.href}
            className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            <div className={`flex-shrink-0 p-2 rounded-lg ${action.bgColor}`}>
              <action.icon className={`h-5 w-5 ${action.color}`} aria-hidden="true" />
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-gray-900">{action.name}</p>
              <p className="text-xs text-gray-500">{action.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
