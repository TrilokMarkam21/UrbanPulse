import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/* ── Request interceptor — attach JWT token ────────── */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('urbanpulse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ── Response interceptor — handle 401 globally ────── */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('urbanpulse_token');
      localStorage.removeItem('urbanpulse_user');
      // Dispatch a custom event so AuthContext can react
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    return Promise.reject(error);
  }
);

/* ── Auth endpoints (public) ───────────────────────── */
export const register = (data) => api.post('/auth/register', data);
export const login    = (data) => api.post('/auth/login', data);
export const getMe    = ()     => api.get('/auth/me');
export const updateProfile = (data) => api.put('/auth/profile', data);

/* ── Zone endpoints (protected) ────────────────────── */
export const fetchZones    = (params) => api.get('/zones', { params });
export const fetchZoneById = (id)     => api.get(`/zones/${id}`);
export const fetchZoneBySlug = (slug) => api.get(`/zones/slug/${slug}`);
export const importZones   = (data)   => api.post('/zones', data);
export const deleteAllZones = ()      => api.delete('/zones');
export const harvestZoneData = (data) => api.post('/harvest', data);

/* ── Analytics endpoints (protected) ───────────────── */
export const fetchRankings   = ()       => api.get('/analytics/rankings');
export const fetchSummary    = ()       => api.get('/analytics/summary');
export const fetchComparison = (ids)    => api.get('/analytics/comparison', { params: { zoneIds: ids } });
export const fetchTrends     = (zoneId) => api.get(`/analytics/trends/${zoneId}`);

/* ── Actions (protected) ──────────────────────────── */
export const recalculateScores = () => api.post('/analytics/recalculate');
export const seedData          = () => api.post('/data/seed');

export default api;
