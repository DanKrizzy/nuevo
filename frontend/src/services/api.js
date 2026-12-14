import axios from 'axios';

const TOKEN_KEY = 'urugo_token';
const SESSION_KEY = 'urugo_session_id';

export const sessionStore = {
  get: () => {
    try {
      let value = localStorage.getItem(SESSION_KEY);
      if (!value) {
        value =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `session-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(SESSION_KEY, value);
      }
      return value;
    } catch {
      return null;
    }
  },
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 20000,
});

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const sessionId = sessionStore.get();
  if (sessionId && !config.headers['x-session-id']) config.headers['x-session-id'] = sessionId;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (
      error.response?.status === 401 &&
      tokenStore.get() &&
      !url.includes('/auth/login') &&
      !url.includes('/auth/register')
    ) {
      tokenStore.clear();
      window.dispatchEvent(new Event('urugo:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export const getApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  return {
    message: data?.message || fallback,
    errors: data?.errors || {},
    status: error?.response?.status,
  };
};

export default api;
