import axios from 'axios';

const API_MEDIA_ORIGINS = [
  'https://ecommerce.routemisr.com/',
  'http://ecommerce.routemisr.com/',
];

export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized';
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.token = token;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    if (API_BASE_URL.startsWith('/')) {
      response.data = rewriteMediaUrls(response.data);
    }
    return response;
  },
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url ?? '';
      if (!url.includes('/auth/signin') && localStorage.getItem('authToken')) {
        localStorage.removeItem('authToken');
        window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
      }
    }
    return Promise.reject(error instanceof Error ? error : new Error('Request failed'));
  },
);

export function getCheckoutReturnUrl(): string {
  return import.meta.env.VITE_APP_URL ?? window.location.origin;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function rewriteMediaUrls(value: unknown): unknown {
  if (typeof value === 'string') {
    for (const prefix of API_MEDIA_ORIGINS) {
      if (value.startsWith(prefix)) {
        return `/media/${value.slice(prefix.length)}`;
      }
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(rewriteMediaUrls);
  }
  if (isPlainObject(value)) {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      result[key] = rewriteMediaUrls(entry);
    }
    return result;
  }
  return value;
}
