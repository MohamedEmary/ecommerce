import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { renderWithProviders } from '../../test/testUtils';
import Register from './Register';

vi.mock('../../api/client', () => ({
  apiClient: { post: vi.fn() },
}));
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockedAxios = vi.mocked(apiClient);

describe('Register', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows validation errors for empty and invalid fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Register />, {
      authValue: { userToken: null, setUserToken: vi.fn() },
    });

    await user.click(screen.getByRole('button', { name: 'Register' }));
    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(screen.getByText('Confirm password is required')).toBeInTheDocument();
    expect(screen.getByText('Phone number is required')).toBeInTheDocument();
  });

  it('registers account, stores token from response, and navigates home', async () => {
    const user = userEvent.setup();
    const setUserToken = vi.fn();
    mockedAxios.post.mockResolvedValueOnce({
      data: { message: 'success', token: 'signup-jwt' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<div>Home Page</div>} />
      </Routes>,
      {
        route: '/register',
        authValue: { userToken: null, setUserToken },
      },
    );

    await user.type(screen.getByLabelText('Name'), 'Mohamed');
    await user.type(screen.getByLabelText('Email address'), 'mohamed@example.com');
    await user.type(screen.getByLabelText('Password'), 'Pass@1234');
    await user.type(screen.getByLabelText('Confirm password'), 'Pass@1234');
    await user.type(screen.getByLabelText('Phone number (01012345678)'), '01012345678');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    await waitFor(() => {
      expect(screen.getByText('Home Page')).toBeInTheDocument();
    });
    expect(setUserToken).toHaveBeenCalledWith('signup-jwt');
    expect(localStorage.getItem('authToken')).toBe('signup-jwt');
    expect(toast.success).toHaveBeenCalledWith('Account created successfully');
  });

  it('shows error banner and toast when registration fails', async () => {
    const user = userEvent.setup();
    mockedAxios.post.mockRejectedValueOnce({
      isAxiosError: true,
      response: { data: { message: 'Account Already Exists' } },
    });

    renderWithProviders(<Register />, {
      authValue: { userToken: null, setUserToken: vi.fn() },
    });

    await user.type(screen.getByLabelText('Name'), 'Mohamed');
    await user.type(screen.getByLabelText('Email address'), 'mohamed@example.com');
    await user.type(screen.getByLabelText('Password'), 'Pass@1234');
    await user.type(screen.getByLabelText('Confirm password'), 'Pass@1234');
    await user.type(screen.getByLabelText('Phone number (01012345678)'), '01012345678');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByText('Account Already Exists')).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith('Please try again');
  });

  it('rejects mismatched passwords and invalid phone format', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Register />, {
      authValue: { userToken: null, setUserToken: vi.fn() },
    });

    await user.type(screen.getByLabelText('Name'), 'Mohamed');
    await user.type(screen.getByLabelText('Email address'), 'mohamed@example.com');
    await user.type(screen.getByLabelText('Password'), 'Pass@1234');
    await user.type(screen.getByLabelText('Confirm password'), 'Other@1234');
    await user.type(screen.getByLabelText('Phone number (01012345678)'), '123-456-7890');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
    expect(screen.getByText('Phone number is not valid (01012345678)')).toBeInTheDocument();
  });
});
