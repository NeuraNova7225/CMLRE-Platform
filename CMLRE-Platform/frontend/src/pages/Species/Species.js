import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  MagnifyingGlassIcon, 
  FunnelIcon,
  EyeIcon,
  MapIcon,
  CalendarIcon,
  TagIcon,
  BeakerIcon
} from '@heroicons/react/24/outline';
import { api } from '../../services/api';

const Species = () => {
  const [filters, setFilters] = useState({
    search: '',
    kingdom: '',
    phylum: '',
    class: '',
    order: '',
    family: '',
    genus: '',
    page: 1,
    limit: 12
  });

  const { data, isLoading, error, refetch } = useQuery(
    ['species', filters],
    () => api.getSpecies(filters),
    {
      keepPreviousData: true,
      staleTime: 30000
    }
  );

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load species data</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Species Database</h1>
        <p className="text-gray-600">Explore marine species information and taxonomy</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <div className="relative">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search species..."
                className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-marine-500 focus:border-marine-500"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kingdom
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-marine-500 focus:border-marine-500"
              value={filters.kingdom}
              onChange={(e) => handleFilterChange('kingdom', e.target.value)}
            >
              <option value="">All Kingdoms</option>
              <option value="Animalia">Animalia</option>
              <option value="Plantae">Plantae</option>
              <option value="Fungi">Fungi</option>
              <option value="Protista">Protista</option>
              <option value="Bacteria">Bacteria</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phylum
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-marine-500 focus:border-marine-500"
              value={filters.phylum}
              onChange={(e) => handleFilterChange('phylum', e.target.value)}
            >
              <option value="">All Phyla</option>
              <option value="Chordata">Chordata</option>
              <option value="Arthropoda">Arthropoda</option>
              <option value="Mollusca">Mollusca</option>
              <option value="Echinodermata">Echinodermata</option>
              <option value="Cnidaria">Cnidaria</option>
              <option value="Porifera">Porifera</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => setFilters({ 
                search: '', 
                kingdom: '', 
                phylum: '', 
                class: '', 
                order: '', 
                family: '', 
                genus: '', 
                page: 1, 
                limit: 12 
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm border p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded mb-4"></div>
              <div className="h-3 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {data?.species?.length === 0 ? (
            <div className="text-center py-12">
              <BeakerIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No species found</h3>
              <p className="text-gray-600">
                Try adjusting your search criteria to find species.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data?.species?.map((species) => (
                  <div key={species.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                    <div className="p-6">
                      <div className="mb-3">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {species.scientific_name}
                        </h3>
                        {species.common_name && (
                          <p className="text-sm text-gray-600 italic">
                            {species.common_name}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-500">
                          <TagIcon className="h-4 w-4 mr-2" />
                          <span>{species.kingdom} → {species.phylum}</span>
                        </div>
                        {species.class && (
                          <div className="flex items-center text-sm text-gray-500">
                            <TagIcon className="h-4 w-4 mr-2" />
                            <span>Class: {species.class}</span>
                          </div>
                        )}
                        {species.order && (
                          <div className="flex items-center text-sm text-gray-500">
                            <TagIcon className="h-4 w-4 mr-2" />
                            <span>Order: {species.order}</span>
                          </div>
                        )}
                        {species.family && (
                          <div className="flex items-center text-sm text-gray-500">
                            <TagIcon className="h-4 w-4 mr-2" />
                            <span>Family: {species.family}</span>
                          </div>
                        )}
                        {species.genus && (
                          <div className="flex items-center text-sm text-gray-500">
                            <TagIcon className="h-4 w-4 mr-2" />
                            <span>Genus: {species.genus}</span>
                          </div>
                        )}
                      </div>

                      {species.conservation_status && (
                        <div className="mb-4">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            species.conservation_status === 'LC' ? 'bg-green-100 text-green-800' :
                            species.conservation_status === 'NT' ? 'bg-yellow-100 text-yellow-800' :
                            species.conservation_status === 'VU' ? 'bg-orange-100 text-orange-800' :
                            species.conservation_status === 'EN' ? 'bg-red-100 text-red-800' :
                            species.conservation_status === 'CR' ? 'bg-red-200 text-red-900' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {species.conservation_status}
                          </span>
                        </div>
                      )}

                      <div className="flex space-x-2">
                        <Link
                          to={`/species/${species.id}`}
                          className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                        >
                          <EyeIcon className="h-4 w-4 mr-2" />
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {data?.pagination && data.pagination.pages > 1 && (
                <div className="flex items-center justify-between bg-white px-4 py-3 rounded-lg shadow-sm border">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={() => handlePageChange(filters.page - 1)}
                      disabled={filters.page === 1}
                      className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => handlePageChange(filters.page + 1)}
                      disabled={filters.page === data.pagination.pages}
                      className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Showing{' '}
                        <span className="font-medium">
                          {(filters.page - 1) * filters.limit + 1}
                        </span>{' '}
                        to{' '}
                        <span className="font-medium">
                          {Math.min(filters.page * filters.limit, data.pagination.total)}
                        </span>{' '}
                        of{' '}
                        <span className="font-medium">{data.pagination.total}</span>{' '}
                        results
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                        <button
                          onClick={() => handlePageChange(filters.page - 1)}
                          disabled={filters.page === 1}
                          className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        {[...Array(Math.min(5, data.pagination.pages))].map((_, i) => {
                          const pageNum = Math.max(1, Math.min(data.pagination.pages - 4, filters.page - 2)) + i;
                          return (
                            <button
                              key={pageNum}
                              onClick={() => handlePageChange(pageNum)}
                              className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                pageNum === filters.page
                                  ? 'z-10 bg-marine-50 border-marine-500 text-marine-600'
                                  : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                        <button
                          onClick={() => handlePageChange(filters.page + 1)}
                          disabled={filters.page === data.pagination.pages}
                          className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Species;
