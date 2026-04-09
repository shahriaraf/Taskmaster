import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: typeof window !== 'undefined'
    ? '/api'
    : (process.env.INTERNAL_API_URL || 'http://localhost:3001'),
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      Cookies.remove('token');
      Cookies.remove('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export default api;

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
};

// ─── Tasks ───────────────────────────────────────────────────────────────────
export const tasksApi = {
  getAll: () => api.get('/tasks'),
  getMy: () => api.get('/tasks/my'),
  create: (data: { title: string; description?: string; assignedUserId?: string }) =>
    api.post('/tasks', data),
  update: (id: string, data: Partial<{ title: string; description: string; status: string; assignedUserId: string }>) =>
    api.patch(`/tasks/${id}`, data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/tasks/${id}/status`, { status }),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const usersApi = {
  getAll: () => api.get('/users'),
  getAssignable: () => api.get('/users/assignable'),
};

// ─── Audit Logs ──────────────────────────────────────────────────────────────
export const auditApi = {
  getAll: (page = 1, limit = 50) =>
    api.get(`/audit-logs?page=${page}&limit=${limit}`),
};
