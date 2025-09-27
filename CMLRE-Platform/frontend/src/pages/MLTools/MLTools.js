import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { 
  BeakerIcon,
  PhotoIcon,
  DocumentTextIcon,
  CpuChipIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowUpTrayIcon
} from '@heroicons/react/24/outline';
import { api } from '../../services/api';
import toast from 'react-hot-toast';

const MLTools = () => {
  const [activeTab, setActiveTab] = useState('taxonomy');
  const [classificationText, setClassificationText] = useState('');
  const [classificationResult, setClassificationResult] = useState(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [otolithResult, setOtolithResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [ednaSequence, setEdnaSequence] = useState('');
  const [ednaResult, setEdnaResult] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const { data: modelStatus, isLoading: statusLoading } = useQuery(
    'ml-models-status',
    () => api.getMLModelStatus(),
    {
      refetchInterval: 30000 // Refetch every 30 seconds
    }
  );

  const handleTextClassification = async () => {
    if (!classificationText.trim()) {
      toast.error('Please enter text to classify');
      return;
    }

    setIsClassifying(true);
    try {
      const result = await api.classifyText({
        text: classificationText,
        model_type: 'taxonomy'
      });
      setClassificationResult(result);
      toast.success('Classification completed successfully');
    } catch (error) {
      toast.error('Classification failed');
    } finally {
      setIsClassifying(false);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUploadedImage(file);
      setOtolithResult(null);
    }
  };

  const handleOtolithAnalysis = async () => {
    if (!uploadedImage) {
      toast.error('Please upload an image first');
      return;
    }

    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('image', uploadedImage);
      formData.append('analysis_type', 'all');

      const result = await api.analyzeOtolith(formData);
      setOtolithResult(result);
      toast.success('Otolith analysis completed successfully');
    } catch (error) {
      toast.error('Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleEDNASearch = async () => {
    if (!ednaSequence.trim()) {
      toast.error('Please enter a DNA sequence');
      return;
    }

    setIsSearching(true);
    try {
      const result = await api.searchEDNA({
        sequence: ednaSequence,
        database: 'all',
        similarity_threshold: 0.95
      });
      setEdnaResult(result);
      toast.success('eDNA search completed successfully');
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setIsSearching(false);
    }
  };

  const getModelStatusIcon = (status) => {
    switch (status) {
      case 'ready':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'loading':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />;
      case 'offline':
      default:
        return <XCircleIcon className="h-5 w-5 text-red-500" />;
    }
  };

  const getModelStatusText = (status) => {
    switch (status) {
      case 'ready':
        return 'Ready';
      case 'loading':
        return 'Loading';
      case 'offline':
      default:
        return 'Offline';
    }
  };

  const tabs = [
    { id: 'taxonomy', name: 'Taxonomy Classifier', icon: DocumentTextIcon },
    { id: 'otolith', name: 'Otolith Analyzer', icon: PhotoIcon },
    { id: 'edna', name: 'eDNA Matcher', icon: BeakerIcon }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI/ML Tools</h1>
        <p className="text-gray-600">Leverage artificial intelligence for marine ecosystem analysis</p>
      </div>

      {/* Model Status */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Model Status</h2>
        {statusLoading ? (
          <div className="animate-pulse space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {modelStatus?.models && Object.entries(modelStatus.models).map(([key, model]) => (
              <div key={key} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                <CpuChipIcon className="h-6 w-6 text-gray-400" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{model.name}</p>
                  <p className="text-xs text-gray-500">v{model.version}</p>
                </div>
                <div className="flex items-center space-x-2">
                  {getModelStatusIcon(model.status)}
                  <span className="text-sm text-gray-600">
                    {getModelStatusText(model.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-marine-500 text-marine-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Taxonomy Classifier */}
          {activeTab === 'taxonomy' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Taxonomic Classification</h3>
                <p className="text-gray-600 mb-4">
                  Classify marine species from descriptive text using AI-powered taxonomy recognition.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description Text
                  </label>
                  <textarea
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-marine-500 focus:border-marine-500"
                    placeholder="Enter a description of the marine species (e.g., 'Large fish with silver scales and elongated body found in deep waters')"
                    value={classificationText}
                    onChange={(e) => setClassificationText(e.target.value)}
                  />
                </div>

                <button
                  onClick={handleTextClassification}
                  disabled={isClassifying || !classificationText.trim()}
                  className="inline-flex items-center px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isClassifying ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Classifying...
                    </>
                  ) : (
                    <>
                      <BeakerIcon className="h-4 w-4 mr-2" />
                      Classify Species
                    </>
                  )}
                </button>
              </div>

              {classificationResult && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Classification Results</h4>
                  <div className="space-y-2">
                    {classificationResult.results?.predictions?.map((prediction, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-white rounded border">
                        <span className="font-medium">{prediction.species}</span>
                        <span className="text-sm text-gray-600">
                          {(prediction.confidence * 100).toFixed(1)}% confidence
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Otolith Analyzer */}
          {activeTab === 'otolith' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Otolith Analysis</h3>
                <p className="text-gray-600 mb-4">
                  Analyze fish otolith images for species identification, age determination, and morphometric measurements.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Otolith Image
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <ArrowUpTrayIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="otolith-upload"
                    />
                    <label
                      htmlFor="otolith-upload"
                      className="cursor-pointer inline-flex items-center px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700"
                    >
                      <PhotoIcon className="h-4 w-4 mr-2" />
                      Choose Image
                    </label>
                    <p className="text-sm text-gray-500 mt-2">
                      Supports JPG, PNG, TIFF formats (max 50MB)
                    </p>
                  </div>
                  {uploadedImage && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                      <p className="text-sm text-green-800">
                        Selected: {uploadedImage.name} ({(uploadedImage.size / 1024 / 1024).toFixed(2)} MB)
                      </p>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleOtolithAnalysis}
                  disabled={isAnalyzing || !uploadedImage}
                  className="inline-flex items-center px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <BeakerIcon className="h-4 w-4 mr-2" />
                      Analyze Otolith
                    </>
                  )}
                </button>
              </div>

              {otolithResult && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Analysis Results</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="font-medium text-gray-700 mb-2">Species Prediction</h5>
                      <p className="text-sm text-gray-600">
                        {otolithResult.results?.species_prediction || 'Unknown'}
                      </p>
                      <p className="text-sm text-gray-500">
                        Confidence: {((otolithResult.results?.confidence_score || 0) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-700 mb-2">Measurements</h5>
                      {otolithResult.results?.measurements && Object.entries(otolithResult.results.measurements).map(([key, value]) => (
                        <p key={key} className="text-sm text-gray-600">
                          {key}: {value} mm
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* eDNA Matcher */}
          {activeTab === 'edna' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">eDNA Sequence Search</h3>
                <p className="text-gray-600 mb-4">
                  Search environmental DNA sequences against marine species databases for species identification.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    DNA Sequence
                  </label>
                  <textarea
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-marine-500 focus:border-marine-500 font-mono text-sm"
                    placeholder="Enter DNA sequence (ATCG format)..."
                    value={ednaSequence}
                    onChange={(e) => setEdnaSequence(e.target.value.toUpperCase())}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Sequence length: {ednaSequence.length} bases
                  </p>
                </div>

                <button
                  onClick={handleEDNASearch}
                  disabled={isSearching || !ednaSequence.trim()}
                  className="inline-flex items-center px-4 py-2 bg-marine-600 text-white rounded-md hover:bg-marine-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSearching ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Searching...
                    </>
                  ) : (
                    <>
                      <BeakerIcon className="h-4 w-4 mr-2" />
                      Search Sequence
                    </>
                  )}
                </button>
              </div>

              {ednaResult && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Search Results</h4>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      Found {ednaResult.results?.total_matches || 0} matches
                    </p>
                    {ednaResult.results?.matches?.slice(0, 5).map((match, index) => (
                      <div key={index} className="p-3 bg-white rounded border">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900">{match.species}</p>
                            <p className="text-sm text-gray-600">{match.accession}</p>
                          </div>
                          <span className="text-sm text-gray-500">
                            {(match.similarity * 100).toFixed(1)}% similarity
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MLTools;
