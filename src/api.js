import axios from 'axios';

// In production, VITE_API_URL points to your Render backend (ending in /api).
// In local development it is empty, so Vite's proxy handles '/api'.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((cfg) => {
  const user = JSON.parse(localStorage.getItem('aihub_user') || 'null');
  if (user?.token) cfg.headers.Authorization = `Bearer ${user.token}`;
  return cfg;
});

export const errMsg = (e) => e.response?.data?.message || e.message || 'Something went wrong';
export default api;