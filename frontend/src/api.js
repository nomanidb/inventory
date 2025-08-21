import axios from 'axios';

export const API_BASE = 'http://localhost/inventory/backend';


const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const t = localStorage.getItem('token');
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    const url = (err?.config?.url || '').toString();


    const isAuthEndpoint =
      url.includes('/auth/login.php') ||
      url.includes('/auth/logout.php') ||
      url.includes('/auth/me.php');

    if (err?.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;
