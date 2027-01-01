import { describe, expect, it } from 'vitest';
import { API_BASE_URL, apiClient, getCheckoutReturnUrl } from './client';

describe('api client', () => {
  it('uses configured base URL', () => {
    expect(apiClient.defaults.baseURL).toBe(API_BASE_URL);
    expect(API_BASE_URL).toBe('/api/v1');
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

  it('rewrites Route media URLs in API responses to /media proxy paths', () => {
    const handlers = (
      apiClient.interceptors.response as unknown as {
        handlers: Array<{
          fulfilled: (res: { data: unknown }) => { data: unknown };
        }>;
      }
    ).handlers;
    const interceptor = handlers[0].fulfilled;

    const result = interceptor({
      data: {
        data: [
          {
            imageCover: 'https://ecommerce.routemisr.com/Route-Academy-products/cover.jpeg',
            images: ['https://ecommerce.routemisr.com/Route-Academy-products/1.jpeg'],
            external: 'https://cdn.example.com/other.jpeg',
            price: 100,
            meta: null,
          },
        ],
      },
    });

    expect(result.data).toEqual({
      data: [
        {
          imageCover: '/media/Route-Academy-products/cover.jpeg',
          images: ['/media/Route-Academy-products/1.jpeg'],
          external: 'https://cdn.example.com/other.jpeg',
          price: 100,
          meta: null,
        },
      ],
    });
  });

  it('returns window.location.origin as default checkout return URL', () => {
    expect(getCheckoutReturnUrl()).toBe(window.location.origin);
  });
});
