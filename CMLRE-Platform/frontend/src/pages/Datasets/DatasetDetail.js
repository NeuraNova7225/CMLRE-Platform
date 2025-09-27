import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  ArrowLeftIcon,
  DocumentArrowDownIcon,
  CalendarIcon,
  UserIcon,
  TagIcon,
  MapIcon,
  ClockIcon,
  EyeIcon,
  ShareIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { api } from '../../services/api';
import toast from 'react-hot-toast';

const DatasetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showShareModal, setShowShareModal] = useState(false);

  const { data, isLoading, error } = useQuery(
    ['dataset', id],
    () => api.getDataset(id),
    {
      enabled: !!id
    }
  );

  const handleDownload = async () => {
    try {
      const response = await api.downloadDataset(id);
      response.files.forEach(file => {
        window.open(file.download_url, '_blank');
      });
      toast.success('Download started');
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this dataset? This action cannot be undone.')) {
      try {
        await api.deleteDataset(id);
        toast.success('Dataset deleted successfully');
        navigate('/datasets');
      } catch (error) {
        toast.error('Failed to delete dataset');
      }
    }
  };

  const copyShareLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('Share link copied to clipboard');
    setShowShareModal(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">Failed to load dataset</p>
        <Link
          to="/datasets"
          className="inline-flex items-center px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Datasets
        </Link>
      </div>
    );
  }

  const dataset = data?.dataset;

  if (!dataset) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Dataset not found</p>
        <Link
          to="/datasets"
          className="inline-flex items-center px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Datasets
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/datasets"
            className="inline-flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Datasets
          </Link>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowShareModal(true)}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <ShareIcon className="h-4 w-4 mr-2" />
            Share
          </button>
          <button
            onClick={handleDownload}
            className="inline-flex items-center px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-marine-600 hover:bg-marine-700"
          >
            <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
            Download
          </button>
        </div>
      </div>

      {/* Dataset Info */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{dataset.title}</h1>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  dataset.is_public 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {dataset.is_public ? 'Public' : 'Private'}
                </span>
                <span className="capitalize">{dataset.data_type}</span>
                <span>{dataset.format.toUpperCase()}</span>
              </div>
            </div>
          </div>

          <p className="text-gray-700 mb-6 leading-relaxed">{dataset.description}</p>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Created</p>
                <p className="text-sm text-gray-600">
                  {new Date(dataset.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Uploaded By</p>
                <p className="text-sm text-gray-600">{dataset.uploaded_by_name || 'Unknown'}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <TagIcon className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Standard</p>
                <p className="text-sm text-gray-600 capitalize">
                  {dataset.standard?.replace('_', ' ') || 'Custom'}
                </p>
              </div>
            </div>

            {dataset.geographic_scope && Object.keys(dataset.geographic_scope).length > 0 && (
              <div className="flex items-start space-x-3">
                <MapIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Geographic Scope</p>
                  <p className="text-sm text-gray-600">
                    {dataset.geographic_scope.min_lat?.toFixed(2)}°N - {dataset.geographic_scope.max_lat?.toFixed(2)}°N
                    <br />
                    {dataset.geographic_scope.min_lon?.toFixed(2)}°E - {dataset.geographic_scope.max_lon?.toFixed(2)}°E
                  </p>
                </div>
              </div>
            )}

            {dataset.temporal_scope && (dataset.temporal_scope.start_date || dataset.temporal_scope.end_date) && (
              <div className="flex items-start space-x-3">
                <ClockIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Temporal Scope</p>
                  <p className="text-sm text-gray-600">
                    {dataset.temporal_scope.start_date && new Date(dataset.temporal_scope.start_date).toLocaleDateString()}
                    {dataset.temporal_scope.start_date && dataset.temporal_scope.end_date && ' - '}
                    {dataset.temporal_scope.end_date && new Date(dataset.temporal_scope.end_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Keywords */}
          {dataset.keywords && dataset.keywords.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {dataset.keywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Files */}
      {data?.files && data.files.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Files</h2>
            <div className="space-y-3">
              {data.files.map((file) => (
                <div key={file.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <DocumentArrowDownIcon className="h-8 w-8 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{file.filename}</p>
                      <p className="text-sm text-gray-500">
                        {(file.file_size / 1024 / 1024).toFixed(2)} MB • {file.file_type}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => window.open(file.download_url, '_blank')}
                      className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <DocumentArrowDownIcon className="h-4 w-4 mr-1" />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Share Dataset</h3>
              <p className="text-sm text-gray-600 mb-4">
                Share this dataset with others by copying the link below.
              </p>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={window.location.href}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
                <button
                  onClick={copyShareLink}
                  className="px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700 text-sm"
                >
                  Copy
                </button>
              </div>
              <div className="mt-4 flex justify-end space-x-2">
                <button
                  onClick={() => setShowShareModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatasetDetail;
