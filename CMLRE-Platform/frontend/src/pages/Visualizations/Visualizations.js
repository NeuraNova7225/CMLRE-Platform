import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { 
  ChartBarIcon,
  MapIcon,
  BeakerIcon,
  DocumentChartBarIcon,
  GlobeAltIcon,
  CalendarIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { api } from '../../services/api';
import { Line, Bar, Doughnut, Scatter } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Visualizations = () => {
  const [selectedVisualization, setSelectedVisualization] = useState('overview');
  const [filters, setFilters] = useState({
    dateRange: '1year',
    region: 'all',
    dataType: 'all'
  });

  const { data: overviewData, isLoading: overviewLoading } = useQuery(
    ['visualizations', 'overview', filters],
    () => api.getVisualizationData('overview', filters),
    {
      enabled: selectedVisualization === 'overview'
    }
  );

  const { data: speciesData, isLoading: speciesLoading } = useQuery(
    ['visualizations', 'species', filters],
    () => api.getVisualizationData('species', filters),
    {
      enabled: selectedVisualization === 'species'
    }
  );

  const { data: distributionData, isLoading: distributionLoading } = useQuery(
    ['visualizations', 'distribution', filters],
    () => api.getVisualizationData('distribution', filters),
    {
      enabled: selectedVisualization === 'distribution'
    }
  );

  const visualizationTypes = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon, description: 'General platform statistics' },
    { id: 'species', name: 'Species Analysis', icon: BeakerIcon, description: 'Species diversity and trends' },
    { id: 'distribution', name: 'Geographic Distribution', icon: MapIcon, description: 'Spatial data visualization' },
    { id: 'temporal', name: 'Temporal Trends', icon: CalendarIcon, description: 'Time-series analysis' },
    { id: 'datasets', name: 'Dataset Analytics', icon: DocumentChartBarIcon, description: 'Dataset usage and metrics' }
  ];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const renderOverviewCharts = () => {
    if (overviewLoading) {
      return <div className="animate-pulse h-64 bg-gray-200 rounded"></div>;
    }

    const data = overviewData || {
      datasetsByType: { oceanographic: 45, taxonomic: 32, otolith: 18, edna: 25, molecular: 12 },
      monthlyUploads: { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], data: [12, 19, 3, 5, 2, 3] },
      userActivity: { labels: ['Scientists', 'Public Users', 'Admins'], data: [45, 120, 8] }
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dataset Types Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Dataset Types</h3>
          <div className="h-64">
            <Doughnut
              data={{
                labels: Object.keys(data.datasetsByType).map(key => key.charAt(0).toUpperCase() + key.slice(1)),
                datasets: [{
                  data: Object.values(data.datasetsByType),
                  backgroundColor: [
                    '#3B82F6',
                    '#10B981',
                    '#F59E0B',
                    '#EF4444',
                    '#8B5CF6'
                  ],
                  borderWidth: 2,
                  borderColor: '#fff'
                }]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Monthly Uploads */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Uploads</h3>
          <div className="h-64">
            <Bar
              data={{
                labels: data.monthlyUploads.labels,
                datasets: [{
                  label: 'Datasets Uploaded',
                  data: data.monthlyUploads.data,
                  backgroundColor: '#3B82F6',
                  borderColor: '#1D4ED8',
                  borderWidth: 1
                }]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: true
                  }
                }
              }}
            />
          </div>
        </div>

        {/* User Activity */}
        <div className="bg-white p-6 rounded-lg shadow-sm border lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Activity</h3>
          <div className="h-64">
            <Bar
              data={{
                labels: data.userActivity.labels,
                datasets: [{
                  label: 'Active Users',
                  data: data.userActivity.data,
                  backgroundColor: ['#10B981', '#3B82F6', '#F59E0B'],
                  borderColor: ['#059669', '#1D4ED8', '#D97706'],
                  borderWidth: 1
                }]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: true
                  }
                }
              }}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderSpeciesCharts = () => {
    if (speciesLoading) {
      return <div className="animate-pulse h-64 bg-gray-200 rounded"></div>;
    }

    const data = speciesData || {
      topSpecies: { labels: ['Tuna', 'Shark', 'Coral', 'Mollusk', 'Crustacean'], data: [45, 32, 28, 22, 18] },
      conservationStatus: { labels: ['LC', 'NT', 'VU', 'EN', 'CR'], data: [120, 45, 32, 18, 8] }
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Species */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Most Documented Species</h3>
          <div className="h-64">
            <Bar
              data={{
                labels: data.topSpecies.labels,
                datasets: [{
                  label: 'Occurrence Records',
                  data: data.topSpecies.data,
                  backgroundColor: '#10B981',
                  borderColor: '#059669',
                  borderWidth: 1
                }]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                scales: {
                  x: {
                    beginAtZero: true
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Conservation Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Conservation Status</h3>
          <div className="h-64">
            <Doughnut
              data={{
                labels: ['Least Concern', 'Near Threatened', 'Vulnerable', 'Endangered', 'Critically Endangered'],
                datasets: [{
                  data: data.conservationStatus.data,
                  backgroundColor: [
                    '#10B981',
                    '#F59E0B',
                    '#F97316',
                    '#EF4444',
                    '#DC2626'
                  ],
                  borderWidth: 2,
                  borderColor: '#fff'
                }]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderDistributionCharts = () => {
    if (distributionLoading) {
      return <div className="animate-pulse h-64 bg-gray-200 rounded"></div>;
    }

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Geographic Distribution</h3>
          <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <MapIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600">Interactive map visualization coming soon</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderVisualizationContent = () => {
    switch (selectedVisualization) {
      case 'overview':
        return renderOverviewCharts();
      case 'species':
        return renderSpeciesCharts();
      case 'distribution':
        return renderDistributionCharts();
      case 'temporal':
        return (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Temporal Trends</h3>
            <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600">Temporal analysis charts coming soon</p>
              </div>
            </div>
          </div>
        );
      case 'datasets':
        return (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Dataset Analytics</h3>
            <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <DocumentChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600">Dataset analytics coming soon</p>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Visualizations</h1>
        <p className="text-gray-600">Explore marine ecosystem data through interactive charts and maps</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date Range
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-marine-500 focus:border-marine-500"
              value={filters.dateRange}
              onChange={(e) => handleFilterChange('dateRange', e.target.value)}
            >
              <option value="1month">Last Month</option>
              <option value="3months">Last 3 Months</option>
              <option value="6months">Last 6 Months</option>
              <option value="1year">Last Year</option>
              <option value="all">All Time</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Region
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-marine-500 focus:border-marine-500"
              value={filters.region}
              onChange={(e) => handleFilterChange('region', e.target.value)}
            >
              <option value="all">All Regions</option>
              <option value="arabian_sea">Arabian Sea</option>
              <option value="bay_of_bengal">Bay of Bengal</option>
              <option value="indian_ocean">Indian Ocean</option>
              <option value="pacific">Pacific Ocean</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Type
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-marine-500 focus:border-marine-500"
              value={filters.dataType}
              onChange={(e) => handleFilterChange('dataType', e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="oceanographic">Oceanographic</option>
              <option value="taxonomic">Taxonomic</option>
              <option value="otolith">Otolith</option>
              <option value="edna">eDNA</option>
              <option value="molecular">Molecular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Visualization Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visualizationTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setSelectedVisualization(type.id)}
            className={`p-4 rounded-lg border text-left transition-colors ${
              selectedVisualization === type.id
                ? 'border-marine-500 bg-marine-50'
                : 'border-gray-200 bg-white hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center space-x-3 mb-2">
              <type.icon className={`h-6 w-6 ${
                selectedVisualization === type.id ? 'text-marine-600' : 'text-gray-400'
              }`} />
              <h3 className={`font-semibold ${
                selectedVisualization === type.id ? 'text-marine-900' : 'text-gray-900'
              }`}>
                {type.name}
              </h3>
            </div>
            <p className="text-sm text-gray-600">{type.description}</p>
          </button>
        ))}
      </div>

      {/* Visualization Content */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        {renderVisualizationContent()}
      </div>
    </div>
  );
};

export default Visualizations;
