import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'https://ecommerce.routemisr.com/api/v1';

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

export function getCheckoutReturnUrl(): string {
  return import.meta.env.VITE_APP_URL ?? window.location.origin;
}
