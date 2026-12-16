/**
 * Expense Service
 * Axios API layer for communicating with the backend
 */
import axios from 'axios';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Create axios instance with base configuration
 */
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor for logging (development)
 */
api.interceptors.request.use(
  (config) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, config.params || config.data);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor for error handling
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (process.env.NODE_ENV === 'development') {
      console.error('[API Error]', error.response?.data || error.message);
    }

    // Transform error response to consistent format
    const message = error.response?.data?.error || error.message || 'An error occurred';
    const status = error.response?.status || 500;

    return Promise.reject({ message, status, originalError: error });
  }
);

/**
 * Expense API Service
 */
export const expenseService = {
  /**
   * Get all expenses with optional filters
   * @param {Object} filters - Filter and sort parameters
   * @returns {Promise<Array>} Array of expenses
   */
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, value);
      }
    });
    const response = await api.get(`${API_ENDPOINTS.EXPENSES}?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Get a single expense by ID
   * @param {string} id - Expense ID
   * @returns {Promise<Object>} Expense object
   */
  getById: async (id) => {
    const response = await api.get(`${API_ENDPOINTS.EXPENSES}/${id}`);
    return response.data.data;
  },

  /**
   * Create a new expense
   * @param {Object} expenseData - Expense data
   * @returns {Promise<Object>} Created expense
   */
  create: async (expenseData) => {
    const response = await api.post(API_ENDPOINTS.EXPENSES, expenseData);
    return response.data.data;
  },

  /**
   * Update an existing expense
   * @param {string} id - Expense ID
   * @param {Object} expenseData - Updated expense data
   * @returns {Promise<Object>} Updated expense
   */
  update: async (id, expenseData) => {
    const response = await api.put(`${API_ENDPOINTS.EXPENSES}/${id}`, expenseData);
    return response.data.data;
  },

  /**
   * Delete an expense
   * @param {string} id - Expense ID
   * @returns {Promise<void>}
   */
  delete: async (id) => {
    await api.delete(`${API_ENDPOINTS.EXPENSES}/${id}`);
  },

  /**
   * Get expense statistics
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Statistics data
   */
  getStats: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, value);
      }
    });
    const response = await api.get(`${API_ENDPOINTS.STATS}?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Get expenses grouped by category
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Array>} Category breakdown
   */
  getCategories: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, value);
      }
    });
    const response = await api.get(`${API_ENDPOINTS.CATEGORIES}?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Check API health
   * @returns {Promise<Object>} Health status
   */
  checkHealth: async () => {
    const response = await api.get(API_ENDPOINTS.HEALTH);
    return response.data;
  },
};

export default expenseService;