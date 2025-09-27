import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  ArrowLeftIcon,
  MapIcon,
  CalendarIcon,
  TagIcon,
  BeakerIcon,
  DocumentTextIcon,
  PhotoIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { api } from '../../services/api';

const SpeciesDetail = () => {
  const { id } = useParams();

  const { data, isLoading, error } = useQuery(
    ['species', id],
    () => api.getSpeciesDetail(id),
    {
      enabled: !!id
    }
  );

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
        <p className="text-red-600 mb-4">Failed to load species information</p>
        <Link
          to="/species"
          className="inline-flex items-center px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Species
        </Link>
      </div>
    );
  }

  const species = data?.species;

  if (!species) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Species not found</p>
        <Link
          to="/species"
          className="inline-flex items-center px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Species
        </Link>
      </div>
    );
  }

  const getConservationStatusColor = (status) => {
    switch (status) {
      case 'LC': return 'bg-green-100 text-green-800';
      case 'NT': return 'bg-yellow-100 text-yellow-800';
      case 'VU': return 'bg-orange-100 text-orange-800';
      case 'EN': return 'bg-red-100 text-red-800';
      case 'CR': return 'bg-red-200 text-red-900';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getConservationStatusText = (status) => {
    switch (status) {
      case 'LC': return 'Least Concern';
      case 'NT': return 'Near Threatened';
      case 'VU': return 'Vulnerable';
      case 'EN': return 'Endangered';
      case 'CR': return 'Critically Endangered';
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          to="/species"
          className="inline-flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Species
        </Link>
      </div>

      {/* Species Info */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {species.scientific_name}
            </h1>
            {species.common_name && (
              <p className="text-xl text-gray-600 italic mb-4">
                {species.common_name}
              </p>
            )}
            {species.conservation_status && (
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${getConservationStatusColor(species.conservation_status)}`}>
                {getConservationStatusText(species.conservation_status)}
              </span>
            )}
          </div>

          {/* Taxonomy */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Taxonomy</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <TagIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Kingdom</p>
                    <p className="text-sm text-gray-600">{species.kingdom}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <TagIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Phylum</p>
                    <p className="text-sm text-gray-600">{species.phylum}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <TagIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Class</p>
                    <p className="text-sm text-gray-600">{species.class || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <TagIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Order</p>
                    <p className="text-sm text-gray-600">{species.order || 'Not specified'}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <TagIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Family</p>
                    <p className="text-sm text-gray-600">{species.family || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <TagIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Genus</p>
                    <p className="text-sm text-gray-600">{species.genus || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <TagIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Species</p>
                    <p className="text-sm text-gray-600">{species.species || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <TagIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Author</p>
                    <p className="text-sm text-gray-600">{species.author || 'Not specified'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {species.description && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed">{species.description}</p>
            </div>
          )}

          {/* Distribution */}
          {species.distribution && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Distribution</h2>
              <div className="flex items-start space-x-3">
                <MapIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                <p className="text-gray-700">{species.distribution}</p>
              </div>
            </div>
          )}

          {/* Habitat */}
          {species.habitat && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Habitat</h2>
              <p className="text-gray-700 leading-relaxed">{species.habitat}</p>
            </div>
          )}

          {/* Ecology */}
          {species.ecology && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Ecology</h2>
              <p className="text-gray-700 leading-relaxed">{species.ecology}</p>
            </div>
          )}

          {/* Additional Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {species.max_length && (
              <div className="flex items-start space-x-3">
                <ChartBarIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Maximum Length</p>
                  <p className="text-sm text-gray-600">{species.max_length} cm</p>
                </div>
              </div>
            )}

            {species.max_weight && (
              <div className="flex items-start space-x-3">
                <ChartBarIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Maximum Weight</p>
                  <p className="text-sm text-gray-600">{species.max_weight} kg</p>
                </div>
              </div>
            )}

            {species.lifespan && (
              <div className="flex items-start space-x-3">
                <CalendarIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Lifespan</p>
                  <p className="text-sm text-gray-600">{species.lifespan} years</p>
                </div>
              </div>
            )}

            {species.depth_range && (
              <div className="flex items-start space-x-3">
                <MapIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Depth Range</p>
                  <p className="text-sm text-gray-600">{species.depth_range} m</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Data */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Occurrences */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3 mb-4">
            <MapIcon className="h-6 w-6 text-marine-600" />
            <h3 className="text-lg font-semibold text-gray-900">Occurrences</h3>
          </div>
          <p className="text-gray-600 mb-4">
            View occurrence records for this species in our database.
          </p>
          <Link
            to={`/occurrences?species=${species.id}`}
            className="inline-flex items-center text-marine-600 hover:text-marine-700 font-medium"
          >
            View Occurrences
            <ArrowLeftIcon className="h-4 w-4 ml-1 rotate-180" />
          </Link>
        </div>

        {/* Datasets */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3 mb-4">
            <DocumentTextIcon className="h-6 w-6 text-marine-600" />
            <h3 className="text-lg font-semibold text-gray-900">Related Datasets</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Explore datasets containing information about this species.
          </p>
          <Link
            to={`/datasets?species=${species.id}`}
            className="inline-flex items-center text-marine-600 hover:text-marine-700 font-medium"
          >
            View Datasets
            <ArrowLeftIcon className="h-4 w-4 ml-1 rotate-180" />
          </Link>
        </div>

        {/* Images */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3 mb-4">
            <PhotoIcon className="h-6 w-6 text-marine-600" />
            <h3 className="text-lg font-semibold text-gray-900">Images</h3>
          </div>
          <p className="text-gray-600 mb-4">
            View images and media related to this species.
          </p>
          <Link
            to={`/species/${species.id}/images`}
            className="inline-flex items-center text-marine-600 hover:text-marine-700 font-medium"
          >
            View Images
            <ArrowLeftIcon className="h-4 w-4 ml-1 rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SpeciesDetail;
