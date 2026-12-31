import { render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('axios');
vi.mock('flowbite', () => ({
  initFlowbite: vi.fn(),
}));
vi.mock('react-slick', () => ({
  default: ({ children }) => <div>{children}</div>,
}));
vi.mock('react-detect-offline', () => ({
  Offline: ({ children }) => <>{children}</>,
}));

const mockedAxios = /** @type {any} */ (axios);

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedAxios.get.mockResolvedValue({ data: { data: [] } });
    mockedAxios.mockResolvedValue({ data: { data: [] } });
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
