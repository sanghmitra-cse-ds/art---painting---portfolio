import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim();

if (import.meta.env.PROD && !rawApiUrl) {
  throw new Error(
    'Missing VITE_API_URL in production build. Configure VITE_API_URL to your backend /api endpoint.'
  );
}

export const API_BASE_URL = rawApiUrl || 'http://localhost:5000/api';

const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

const TOKEN_KEY = 'art_portfolio_token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function resolveMediaUrl(relativePath) {
  if (!relativePath) return '';
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  return `${BACKEND_ORIGIN}${relativePath.startsWith('/') ? '' : '/'}${relativePath}`;
}

export function extractApiError(err, fallback = 'Something went wrong. Please try again.') {
  const responseData = err?.response?.data;
  if (responseData) {
    return {
      message: responseData.message || fallback,
      fieldErrors: responseData.fieldErrors || {},
      status: err.response.status,
    };
  }
  if (err?.request) {
    return {
      message: 'Unable to reach the server. Please verify the backend is running.',
      fieldErrors: {},
      status: 0,
    };
  }
  return {
    message: err?.message || fallback,
    fieldErrors: {},
    status: 0,
  };
}

export function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthAttempt && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);
