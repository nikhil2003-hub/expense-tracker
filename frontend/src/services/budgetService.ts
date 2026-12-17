import axios from 'axios';
import type { Budget } from '../types';
import type { Category } from '../utils/constants';

interface ApiResponse<T> {
  data: T;
}

interface ApiError {
  message: string;
  status: number;
  originalError: unknown;
}

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  response => response,
  error => {
    const apiError: ApiError = {
      message: error.response?.data?.error || error.message || 'An error occurred',
      status: error.response?.status || 500,
      originalError: error,
    };
    return Promise.reject(apiError);
  }
);

const budgetService = {
  getAll: async (): Promise<Budget[]> => {
    const response = await api.get<ApiResponse<Budget[]>>('/budgets');
    return response.data.data;
  },

  save: async (category: Category, monthlyLimit: number): Promise<Budget> => {
    const response = await api.put<ApiResponse<Budget>>(
      `/budgets/${encodeURIComponent(category)}`,
      { monthlyLimit }
    );
    return response.data.data;
  },

  remove: async (category: Category): Promise<void> => {
    await api.delete(`/budgets/${encodeURIComponent(category)}`);
  },
};

export { budgetService };
export default budgetService;
