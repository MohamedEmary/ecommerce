import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from './api/client';
import App from './App';

vi.mock('./api/client', () => ({
  AUTH_UNAUTHORIZED_EVENT: 'auth:unauthorized',
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
  getCheckoutReturnUrl: vi.fn(() => 'http://localhost'),
}));

const mockedClient = vi.mocked(apiClient);

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.pushState({}, '', '/');
    mockedClient.get.mockResolvedValue({ data: { data: [] } });
  });

  it('redirects unauthenticated users to login route', async () => {
    render(<App />);
    expect(await screen.findByText('Welcome back')).toBeInTheDocument();
  });

  it('renders home route for authenticated users', async () => {
    localStorage.setItem('authToken', 'valid-token');
    mockedClient.get.mockImplementation((url) => {
      if (url === '/cart') {
        return Promise.resolve({ data: { data: { _id: 'c1', totalCartPrice: 0, products: [] } } });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    render(<App />);
    expect(await screen.findByText('Explore Essentials')).toBeInTheDocument();
  });

  it('renders 404 route for unknown paths', async () => {
    window.history.pushState({}, '', '/does-not-exist');
    render(<App />);
    expect(await screen.findByText('Page not found')).toBeInTheDocument();
  });
});
