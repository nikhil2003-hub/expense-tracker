import axios from 'axios';
import { API_ENDPOINTS } from '../utils/constants';
import type {
  CategorySpending,
  Expense,
  ExpenseFilters,
  ExpenseInput,
  ExpenseStats,
} from '../types';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  message?: string;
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

api.interceptors.request.use(
  config => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, config.params || config.data);
    }
    return config;
  },
  error => Promise.reject(error)
);

api.interceptors.response.use(
  response => response,
  error => {
    if (process.env.NODE_ENV === 'development') {
      console.error('[API Error]', error.response?.data || error.message);
    }

    const apiError: ApiError = {
      message: error.response?.data?.error || error.message || 'An error occurred',
      status: error.response?.status || 500,
      originalError: error,
    };
    return Promise.reject(apiError);
  }
);

const serializeFilters = (filters: ExpenseFilters): URLSearchParams => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      params.append(key, value);
    }
  });
  return params;
};

const expenseService = {
  getAll: async (filters: ExpenseFilters = {}): Promise<Expense[]> => {
    const response = await api.get<ApiResponse<Expense[]>>(
      `${API_ENDPOINTS.EXPENSES}?${serializeFilters(filters).toString()}`
    );
    return response.data.data;
  },

  getById: async (id: string): Promise<Expense> => {
    const response = await api.get<ApiResponse<Expense>>(`${API_ENDPOINTS.EXPENSES}/${id}`);
    return response.data.data;
  },

  create: async (expenseData: ExpenseInput): Promise<Expense> => {
    const response = await api.post<ApiResponse<Expense>>(API_ENDPOINTS.EXPENSES, expenseData);
    return response.data.data;
  },

  update: async (id: string, expenseData: ExpenseInput): Promise<Expense> => {
    const response = await api.put<ApiResponse<Expense>>(`${API_ENDPOINTS.EXPENSES}/${id}`, expenseData);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`${API_ENDPOINTS.EXPENSES}/${id}`);
  },

  getStats: async (filters: ExpenseFilters = {}): Promise<ExpenseStats> => {
    const response = await api.get<ApiResponse<ExpenseStats>>(
      `${API_ENDPOINTS.STATS}?${serializeFilters(filters).toString()}`
    );
    return response.data.data;
  },

  getCategories: async (filters: ExpenseFilters = {}): Promise<CategorySpending[]> => {
    const response = await api.get<ApiResponse<CategorySpending[]>>(
      `${API_ENDPOINTS.CATEGORIES}?${serializeFilters(filters).toString()}`
    );
    return response.data.data;
  },

  checkHealth: async (): Promise<ApiResponse<unknown>> => {
    const response = await api.get<ApiResponse<unknown>>(API_ENDPOINTS.HEALTH);
    return response.data;
  },
};

export { expenseService };
export default expenseService;
