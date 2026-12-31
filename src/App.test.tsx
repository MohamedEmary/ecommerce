import { render, screen, waitFor } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from './api/client';
import App from './App';

vi.mock('./api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
  getCheckoutReturnUrl: () => 'http://localhost',
}));
vi.mock('flowbite', () => ({
  initFlowbite: vi.fn(),
}));
vi.mock('react-slick', () => ({
  default: ({ children }: PropsWithChildren) => <div>{children}</div>,
}));
vi.mock('react-detect-offline', () => ({
  Offline: ({ children }: PropsWithChildren) => <>{children}</>,
}));

const mockedClient = vi.mocked(apiClient);

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedClient.get.mockResolvedValue({ data: { data: [] } });
    window.history.pushState({}, '', '/');
  });

  it('redirects unauthenticated users from / to /login', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Login Now')).toBeInTheDocument();
    });
  });

  it('renders home route for authenticated users', async () => {
    localStorage.setItem('authToken', 'valid-token');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Popular Categories')).toBeInTheDocument();
    });
    expect(screen.getByText('Our Products')).toBeInTheDocument();
  });

  it('renders NotFound page for unknown routes', async () => {
    window.history.pushState({}, '', '/does-not-exist');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Page not found')).toBeInTheDocument();
    });
  });
});
