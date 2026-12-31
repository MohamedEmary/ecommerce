import axios from 'axios';

const API_MEDIA_ORIGIN = 'https://ecommerce.routemisr.com/';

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

apiClient.interceptors.response.use((response) => {
  response.data = rewriteMediaUrls(response.data);
  return response;
});

export function getCheckoutReturnUrl(): string {
  return import.meta.env.VITE_APP_URL ?? window.location.origin;
}

function rewriteMediaUrls(value: unknown): unknown {
  if (typeof value === 'string') {
    if (value.startsWith(API_MEDIA_ORIGIN)) {
      return `/media/${value.slice(API_MEDIA_ORIGIN.length)}`;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(rewriteMediaUrls);
  }
  if (value !== null && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      result[key] = rewriteMediaUrls(entry);
    }
    return result;
  }
  return value;
}
