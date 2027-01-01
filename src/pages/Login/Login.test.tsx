import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { renderWithProviders } from '../../test/testUtils';
import Login from './Login';

vi.mock('../../api/client', () => ({
  apiClient: { post: vi.fn() },
}));
const mockedAxios = vi.mocked(apiClient);

describe('Login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates email and password fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Login />, {
      authValue: { userToken: null, setUserToken: vi.fn() },
    });

    await user.click(screen.getByRole('button', { name: 'Login' }));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email address'), 'invalid');
    await user.tab();
    expect(await screen.findByText('Email is not valid')).toBeInTheDocument();
  });

  it('logs in user, saves token, and navigates home', async () => {
    const user = userEvent.setup();
    const setUserToken = vi.fn();
    mockedAxios.post.mockResolvedValueOnce({
      data: { message: 'success', token: 'jwt-123' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<div>Home Page</div>} />
      </Routes>,
      {
        route: '/login',
        authValue: { userToken: null, setUserToken },
      },
    );

    await user.type(screen.getByLabelText('Email address'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(screen.getByText('Home Page')).toBeInTheDocument();
    });
    expect(setUserToken).toHaveBeenCalledWith('jwt-123');
    expect(localStorage.getItem('authToken')).toBe('jwt-123');
  });

  it('supports Login as guest button', async () => {
    const user = userEvent.setup();
    const setUserToken = vi.fn();
    mockedAxios.post.mockResolvedValueOnce({
      data: { message: 'success', token: 'demo-jwt' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<div>Home Page</div>} />
      </Routes>,
      {
        route: '/login',
        authValue: { userToken: null, setUserToken },
      },
    );

    await user.click(screen.getByRole('button', { name: 'Login as guest' }));

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith('/auth/signin', {
        email: 'demo1@demo.com',
        password: '123456@demo',
      });
    });
    expect(setUserToken).toHaveBeenCalledWith('demo-jwt');
  });

  it('shows server error message on failed login', async () => {
    const user = userEvent.setup();
    mockedAxios.post.mockRejectedValueOnce({
      isAxiosError: true,
      response: { data: { message: 'Incorrect email or password' } },
    });

    renderWithProviders(<Login />, {
      authValue: { userToken: null, setUserToken: vi.fn() },
    });

    await user.type(screen.getByLabelText('Email address'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Incorrect email or password')).toBeInTheDocument();
  });
});
