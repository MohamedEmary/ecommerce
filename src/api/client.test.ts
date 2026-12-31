import { describe, expect, it } from 'vitest';
import { API_BASE_URL, apiClient, getCheckoutReturnUrl } from './client';

describe('api client', () => {
  it('uses configured base URL', () => {
    expect(apiClient.defaults.baseURL).toBe(API_BASE_URL);
  });

  it('attaches token header when authToken exists in localStorage', () => {
    const handlers = (
      apiClient.interceptors.request as unknown as {
        handlers: Array<{
          fulfilled: (cfg: { headers: Record<string, string> }) => {
            headers: Record<string, string>;
          };
        }>;
      }
    ).handlers;
    const interceptor = handlers[0].fulfilled;

    const withoutToken = interceptor({ headers: {} });
    expect(withoutToken.headers.token).toBeUndefined();

    localStorage.setItem('authToken', 'abc-token');
    const withToken = interceptor({ headers: {} });
    expect(withToken.headers.token).toBe('abc-token');
  });

  it('returns window.location.origin as default checkout return URL', () => {
    expect(getCheckoutReturnUrl()).toBe(window.location.origin);
  });
});
