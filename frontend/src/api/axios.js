import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor: attach JWT bearer token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('smartpay_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: extract response data or standardized error message
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorResponse = error.response?.data;
    const message =
      errorResponse?.message ||
      (errorResponse?.validationErrors
        ? Object.values(errorResponse.validationErrors).join(', ')
        : 'An unexpected error occurred. Please try again.');

    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      localStorage.removeItem('smartpay_token');
      localStorage.removeItem('smartpay_user');
      window.dispatchEvent(new Event('smartpay:unauthorized'));
    }

    return Promise.reject(new Error(message));
  }
);

export default api;

