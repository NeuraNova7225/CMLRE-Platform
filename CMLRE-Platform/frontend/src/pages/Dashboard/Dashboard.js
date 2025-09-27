import React from 'react';
import { useQuery } from 'react-query';
import { 
  FolderIcon, 
  BeakerIcon, 
  ChartBarIcon,
  CpuChipIcon,
  GlobeAltIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { visualizationsAPI } from '../../services/api';
import StatsCard from '../../components/Dashboard/StatsCard';
import RecentActivity from '../../components/Dashboard/RecentActivity';
import DataTypeDistribution from '../../components/Dashboard/DataTypeDistribution';
import TopSpecies from '../../components/Dashboard/TopSpecies';
import QuickActions from '../../components/Dashboard/QuickActions';

const Dashboard = () => {
  const { data: dashboardData, isLoading, error } = useQuery(
    'dashboard',
    visualizationsAPI.getDashboardData,
    {
      refetchInterval: 30000, // Refetch every 30 seconds
    }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-dots">
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-lg">Failed to load dashboard data</div>
        <div className="text-gray-500 text-sm mt-2">
          {error.response?.data?.message || 'Please try again later'}
        </div>
      </div>
    );
  }

  const { summary, recent_uploads, top_species, data_type_distribution } = dashboardData?.data || {};

  const stats = [
    {
      name: 'Total Species',
      value: summary?.total_species || 0,
      icon: BeakerIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      change: '+12%',
      changeType: 'positive'
    },
    {
      name: 'Total Occurrences',
      value: summary?.total_occurrences || 0,
      icon: GlobeAltIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      change: '+8%',
      changeType: 'positive'
    },
    {
      name: 'Total Datasets',
      value: summary?.total_datasets || 0,
      icon: FolderIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      change: '+5%',
      changeType: 'positive'
    },
    {
      name: 'ML Analyses',
      value: '24',
      icon: CpuChipIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      change: '+15%',
      changeType: 'positive'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome to the CMLRE Marine Ecosystem Platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatsCard key={stat.name} stat={stat} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          {/* Data Type Distribution */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Data Type Distribution</h3>
              <ChartBarIcon className="h-5 w-5 text-gray-400" />
            </div>
            <DataTypeDistribution data={data_type_distribution} />
          </div>

          {/* Top Species */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Top Species by Occurrences</h3>
              <BeakerIcon className="h-5 w-5 text-gray-400" />
            </div>
            <TopSpecies data={top_species} />
          </div>
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <QuickActions />

          {/* Recent Activity */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
              <DocumentTextIcon className="h-5 w-5 text-gray-400" />
            </div>
            <RecentActivity data={recent_uploads} />
          </div>
        </div>
      </div>

      {/* Platform Overview */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Platform Overview</h3>
          <GlobeAltIcon className="h-5 w-5 text-gray-400" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-marine-600">Sustainable</div>
            <div className="text-sm text-gray-500 mt-1">Food Systems</div>
            <p className="text-xs text-gray-400 mt-2">
              Supporting marine ecosystem conservation and sustainable resource management
            </p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-ocean-600">AI-Powered</div>
            <div className="text-sm text-gray-500 mt-1">Analysis</div>
            <p className="text-xs text-gray-400 mt-2">
              Advanced machine learning for species identification and ecosystem analysis
            </p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">Open Data</div>
            <div className="text-sm text-gray-500 mt-1">Standards</div>
            <p className="text-xs text-gray-400 mt-2">
              Darwin Core and OBIS compliant data for global marine research
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
