import axios from 'axios';

// Shared API transport; feature endpoints can be layered on this when the backend phase begins.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  withCredentials: true,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  config.headers.set('Accept-Language', localStorage.getItem('ui-locale') ?? 'en');
  return config;
});
