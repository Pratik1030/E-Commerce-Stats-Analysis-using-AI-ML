import axios from 'axios';

// Base API URL - Update this to match your backend server
const BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    if (config.data) {
      console.log('Request Data:', config.data);
    }
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log('API Success:', response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error('API Error:', error.config?.url, error.message);
    console.error('Error details:', error.response?.data || error.message);
    console.error('Full error:', error);
    return Promise.reject(error);
  }
);

// Event tracking API calls
export const trackAddToCart = async (eventData) => {
  const response = await api.post('/analytics/track/add-to-cart', eventData);
  return response.data;
};

export const trackRemoveFromCart = async (eventData) => {
  const response = await api.post('/analytics/track/remove-from-cart', eventData);
  return response.data;
};

export const trackPurchase = async (eventData) => {
  const response = await api.post('/analytics/track/purchase', eventData);
  return response.data;
};

// Analytics API calls
export const getTotalCartAdds = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/total-cart-adds?${params}`);
  return response.data;
};

export const getTotalCartRemovals = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/total-cart-removals?${params}`);
  return response.data;
};

export const getTotalPurchases = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/total-purchases?${params}`);
  return response.data;
};

export const getTotalRevenue = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/total-revenue?${params}`);
  return response.data;
};

export const getTopCartProducts = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.limit) params.append('limit', filters.limit);
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/top-cart-products?${params}`);
  return response.data;
};

export const getTopPurchasedProducts = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.limit) params.append('limit', filters.limit);
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/top-purchased-products?${params}`);
  return response.data;
};

export const getAverageCartValue = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/average-cart-value?${params}`);
  return response.data;
};

export const getAverageOrderValue = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/average-order-value?${params}`);
  return response.data;
};

export const getCartToPurchaseConversion = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/cart-to-purchase-conversion?${params}`);
  return response.data;
};

export const getDashboardAnalytics = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  
  const response = await api.get(`/analytics/dashboard?${params}`);
  return response.data;
};

// Health check function for debugging
export const testBackendConnection = async () => {
  try {
    console.log('Testing backend connection to:', BASE_URL);
    const response = await axios.get('http://localhost:3000/health');
    console.log('Backend health check successful:', response.data);
    return response.data;
  } catch (error) {
    console.error('Backend connection failed:', error.message);
    throw error;
  }
};

export default api;
