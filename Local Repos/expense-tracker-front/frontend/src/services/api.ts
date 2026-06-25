import axios from 'axios';
import type {
  Budget,
  Category,
  ImportResult,
  RecurringTransaction,
  ReportSummary,
  Transaction,
  User,
  UserSettings,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    api.post<{ access_token: string }>('/auth/register', data),
  login: (username: string, password: string) => {
    const form = new URLSearchParams();
    form.append('username', username);
    form.append('password', password);
    return api.post<{ access_token: string }>('/auth/login', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  },
  me: () => api.get<User>('/auth/me'),
};

export const categoriesApi = {
  list: () => api.get<Category[]>('/categories'),
  create: (data: { name: string; type: 'expense' | 'income' }) => api.post<Category>('/categories', data),
  update: (id: number, data: Partial<{ name: string; type: 'expense' | 'income' }>) =>
    api.put<Category>(`/categories/${id}`, data),
  remove: (id: number) => api.delete(`/categories/${id}`),
};

export const transactionsApi = {
  list: (params?: Record<string, string | number>) => api.get<Transaction[]>('/transactions', { params }),
  create: (data: Omit<Transaction, 'id' | 'user_id'>) => api.post<Transaction>('/transactions', data),
  update: (id: number, data: Partial<Transaction>) => api.put<Transaction>(`/transactions/${id}`, data),
  remove: (id: number) => api.delete(`/transactions/${id}`),
};

export const budgetsApi = {
  list: () => api.get<Budget[]>('/budgets'),
  create: (data: { category_id: number; amount: number; period: 'weekly' | 'monthly' }) =>
    api.post<Budget>('/budgets', data),
  update: (id: number, data: Partial<Budget>) => api.put<Budget>(`/budgets/${id}`, data),
  remove: (id: number) => api.delete(`/budgets/${id}`),
};

export const recurringApi = {
  list: () => api.get<RecurringTransaction[]>('/recurring'),
  create: (data: Omit<RecurringTransaction, 'id' | 'user_id'>) =>
    api.post<RecurringTransaction>('/recurring', data),
  update: (id: number, data: Partial<RecurringTransaction>) =>
    api.put<RecurringTransaction>(`/recurring/${id}`, data),
  remove: (id: number) => api.delete(`/recurring/${id}`),
};

export const reportsApi = {
  summary: (params?: Record<string, string>) => api.get<ReportSummary>('/reports/summary', { params }),
  exportCsv: (params?: Record<string, string>) =>
    api.get('/reports/csv-export', { params, responseType: 'blob' }),
  importCsv: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<ImportResult>('/csv-import', form);
  },
};

export const settingsApi = {
  get: () => api.get<UserSettings>('/settings'),
  update: (data: UserSettings) => api.put<UserSettings>('/settings', data),
};

export default api;
