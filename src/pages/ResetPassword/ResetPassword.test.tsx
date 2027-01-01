import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { renderWithProviders } from '../../test/testUtils';
import ResetPassword from './ResetPassword';

vi.mock('../../api/client', () => ({
  apiClient: { put: vi.fn() },
}));
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockedAxios = vi.mocked(apiClient);

describe('ResetPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('email', 'user@example.com');
  });

  it('validates new password strength', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ResetPassword />, {
      authValue: { userToken: null, setUserToken: vi.fn() },
    });

    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText('Password is required')).toBeInTheDocument();

    await user.type(screen.getByLabelText('New Password'), 'short');
    await user.tab();
    expect(
      await screen.findByText('Password must be at least 8 characters long'),
    ).toBeInTheDocument();
  });

  it('resets password, stores token, clears email, and navigates home', async () => {
    const user = userEvent.setup();
    const setUserToken = vi.fn();
    mockedAxios.put.mockResolvedValueOnce({
      status: 200,
      data: { token: 'reset-jwt' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/reset" element={<ResetPassword />} />
        <Route path="/" element={<div>Home Page</div>} />
      </Routes>,
      {
        route: '/reset',
        authValue: { userToken: null, setUserToken },
      },
    );

    await user.type(screen.getByLabelText('New Password'), 'NewPass@123');
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByText('Home Page')).toBeInTheDocument();
    });
    expect(mockedAxios.put).toHaveBeenCalledWith('/auth/resetPassword', {
      email: 'user@example.com',
      newPassword: 'NewPass@123',
    });
    expect(setUserToken).toHaveBeenCalledWith('reset-jwt');
    expect(localStorage.getItem('authToken')).toBe('reset-jwt');
    expect(localStorage.getItem('email')).toBeNull();
    expect(toast.success).toHaveBeenCalledWith('Password has been reset successfully');
  });

  it('shows error banner and toast when reset fails', async () => {
    const user = userEvent.setup();
    mockedAxios.put.mockRejectedValueOnce({
      isAxiosError: true,
      response: { data: { message: 'Reset failed' } },
    });

    renderWithProviders(<ResetPassword />, {
      authValue: { userToken: null, setUserToken: vi.fn() },
    });

    await user.type(screen.getByLabelText('New Password'), 'NewPass@123');
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(await screen.findByText('Reset failed')).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith('Something went wrong, please try again');
  });
});
