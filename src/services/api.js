// src/services/api.js
import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true, // Important for CORS with credentials
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
    }
    console.log(`Making ${config.method?.toUpperCase()} request to:`, config.url);
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Responsae:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Error:', error);

    if (error.code === 'ERR_NETWORK') {
      toast.error('Cannot connect to server. Make sure the backend is running.');
      return Promise.reject(error);
    }

    const { response } = error;

    if (response) {
      console.error('Error response:', response.status, response.data);

      switch (response.status) {
        case 401:
          // Unauthorized - clear token & redirect
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
          if (!['/login', '/register'].includes(window.location.pathname)) {
            window.location.href = '/login';
          }
          break;
        case 403:
          toast.error('You are not authorized to perform this action');
          break;
        case 404:
          toast.error('Resource not found');
          break;
        case 422:
          const validationErrors = response.data?.errors || {};
          const firstError = Object.values(validationErrors)[0]?.[0];
          if (firstError) toast.error(firstError);
          break;
        case 500:
          toast.error('Server error. Please try again later.');
          break;
        default:
          toast.error(response.data?.message || 'An error occurred');
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection and backend server.');
    } else {
      toast.error('An unexpected error occurred');
    }

    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (data) => {
    console.log('Registering user with data:', data);
    return api.post('/auth/register', data);
  },
  login: (data) => {
    console.log('Logging in user with data:', data);
    return api.post('/auth/login', data);
  },
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.warn('Logout API call failed:', error);
      // Continue logout even if API fails
    } finally {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
  },
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  refreshToken: () => api.post('/auth/refresh-token'),
};

// Categories API calls
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Lost Items API calls
export const lostItemsAPI = {
  getAll: (params) => api.get('/lost-items', { params }),
  getById: (id) => api.get(`/lost-items/${id}`),
  create: (data) => api.post('/lost-items', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.put(`/lost-items/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/lost-items/${id}`),
  updateStatus: (id, data) => api.patch(`/lost-items/${id}/status`, data),
  getMyItems: (params) => api.get('/lost-items/my-items', { params }),
};

// Found Items API calls
export const foundItemsAPI = {
  getAll: (params) => api.get('/found-items', { params }),
  getById: (id) => api.get(`/found-items/${id}`),
  create: (data) => api.post('/found-items', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.put(`/found-items/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/found-items/${id}`),
  updateStatus: (id, data) => api.patch(`/found-items/${id}/status`, data),
  getMyItems: (params) => api.get('/found-items/my-items', { params }),
};

// Claims API calls
export const claimsAPI = {
  getAll: (params) => api.get('/claims', { params }),
  getById: (id) => api.get(`/claims/${id}`),
  create: (data) => api.post('/claims', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.put(`/claims/${id}`, data),
  delete: (id) => api.delete(`/claims/${id}`),
  approve: (id, data) => api.patch(`/claims/${id}/approve`, data),
  reject: (id, data) => api.patch(`/claims/${id}/reject`, data),
  cancel: (id) => api.patch(`/claims/${id}/cancel`),
  markReturned: (id, data) => api.patch(`/claims/${id}/mark-returned`, data),
  getMyClaims: (params) => api.get('/claims/my-claims', { params }),
  getClaimsForMyItems: (params) => api.get('/claims/for-my-items', { params }),
};

// Dashboard API calls
export const dashboardAPI = {
  getStats: () => api.get('/dashboard'),
  getStatistics: () => api.get('/dashboard/statistics'),
  getRecentActivity: () => api.get('/dashboard/recent-activity'),
};

// Admin API calls
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getStatistics: () => api.get('/admin/statistics'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getAllItems: (params) => api.get('/admin/all-items', { params }),
  toggleFeature: (type, id) => api.patch(`/admin/items/${type}/${id}/feature`),
  moderateItem: (type, id, data) => api.patch(`/admin/items/${type}/${id}/moderate`, data),
  getPendingClaims: (params) => api.get('/admin/pending-claims', { params }),
  getReports: (params) => api.get('/admin/reports', { params }),
  bulkActions: (data) => api.post('/admin/bulk-actions', data),
};

export default api;
