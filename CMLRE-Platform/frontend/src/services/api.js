import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  refreshToken: () => api.post('/auth/refresh'),
};

// Datasets API
export const datasetsAPI = {
  getAll: (params) => api.get('/datasets', { params }),
  getById: (id) => api.get(`/datasets/${id}`),
  upload: (formData, onUploadProgress) => 
    api.post('/datasets/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
  download: (id, fileId) => api.get(`/datasets/${id}/download`, { 
    params: fileId ? { file_id: fileId } : {} 
  }),
  update: (id, data) => api.put(`/datasets/${id}`, data),
  delete: (id) => api.delete(`/datasets/${id}`),
};

// Species API
export const speciesAPI = {
  search: (params) => api.get('/species/search', { params }),
  filter: (params) => api.get('/species/filter', { params }),
  getById: (id) => api.get(`/species/${id}`),
  getTaxonomyTree: (level) => api.get('/species/taxonomy/tree', { 
    params: { level } 
  }),
  create: (data) => api.post('/species', data),
  update: (id, data) => api.put(`/species/${id}`, data),
  delete: (id) => api.delete(`/species/${id}`),
};

// Visualizations API
export const visualizationsAPI = {
  getMapData: (params) => api.get('/visualizations/map', { params }),
  getChartData: (params) => api.get('/visualizations/charts', { params }),
  getDashboardData: () => api.get('/visualizations/dashboard'),
};

// ML API
export const mlAPI = {
  classify: (data) => api.post('/ml/classify', data),
  analyzeOtolith: (formData, onUploadProgress) =>
    api.post('/ml/otolith/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
  searchEDNA: (data) => api.post('/ml/edna/search', data),
  getModelStatus: () => api.get('/ml/models/status'),
  getJobStatus: (jobId) => api.get(`/ml/jobs/${jobId}`),
};

// Admin API
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  createUser: (userData) => api.post('/admin/users', userData),
  updateUser: (id, userData) => api.put(`/admin/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getDatasets: (params) => api.get('/admin/datasets', { params }),
  updateDataset: (id, data) => api.put(`/admin/datasets/${id}`, data),
  getStatistics: () => api.get('/admin/statistics'),
};

// File upload helper
export const uploadFile = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
    },
  });
};

// Error handler
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error status
    return {
      message: error.response.data?.message || 'An error occurred',
      status: error.response.status,
      data: error.response.data,
    };
  } else if (error.request) {
    // Request was made but no response received
    return {
      message: 'Network error. Please check your connection.',
      status: 0,
    };
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      status: 0,
    };
  }
};

// Unified API object for easier imports
export const api = {
  // Auth methods
  login: (credentials) => authAPI.login(credentials),
  register: (userData) => authAPI.register(userData),
  getProfile: () => authAPI.getProfile(),
  updateProfile: (userData) => authAPI.updateProfile(userData),
  refreshToken: () => authAPI.refreshToken(),

  // Dataset methods
  getDatasets: (params) => datasetsAPI.getAll(params),
  getDataset: (id) => datasetsAPI.getById(id),
  uploadDataset: (formData, onUploadProgress) => datasetsAPI.upload(formData, onUploadProgress),
  downloadDataset: (id, fileId) => datasetsAPI.download(id, fileId),
  updateDataset: (id, data) => datasetsAPI.update(id, data),
  deleteDataset: (id) => datasetsAPI.delete(id),

  // Species methods
  getSpecies: (params) => speciesAPI.search(params),
  getSpeciesDetail: (id) => speciesAPI.getById(id),
  getSpeciesFilter: (params) => speciesAPI.filter(params),
  getTaxonomyTree: (level) => speciesAPI.getTaxonomyTree(level),
  createSpecies: (data) => speciesAPI.create(data),
  updateSpecies: (id, data) => speciesAPI.update(id, data),
  deleteSpecies: (id) => speciesAPI.delete(id),

  // Visualization methods
  getVisualizationData: (type, params) => {
    switch (type) {
      case 'overview':
        return visualizationsAPI.getDashboardData();
      case 'species':
        return visualizationsAPI.getChartData({ ...params, type: 'species' });
      case 'distribution':
        return visualizationsAPI.getMapData(params);
      default:
        return visualizationsAPI.getChartData(params);
    }
  },

  // ML methods
  classifyText: (data) => mlAPI.classify(data),
  analyzeOtolith: (formData, onUploadProgress) => mlAPI.analyzeOtolith(formData, onUploadProgress),
  searchEDNA: (data) => mlAPI.searchEDNA(data),
  getMLModelStatus: () => mlAPI.getModelStatus(),
  getMLJobStatus: (jobId) => mlAPI.getJobStatus(jobId),

  // Admin methods
  getAdminStats: () => adminAPI.getStatistics(),
  getUsers: (params) => adminAPI.getUsers(params),
  createUser: (userData) => adminAPI.createUser(userData),
  updateUser: (id, userData) => adminAPI.updateUser(id, userData),
  updateUserStatus: (id, isActive) => adminAPI.updateUser(id, { is_active: isActive }),
  deleteUser: (id) => adminAPI.deleteUser(id),
  getSystemLogs: () => api.get('/admin/logs'),

  // Upload helper
  uploadFile: (file, onProgress) => uploadFile(file, onProgress),

  // Error handler
  handleError: (error) => handleAPIError(error),
};

export default api;
