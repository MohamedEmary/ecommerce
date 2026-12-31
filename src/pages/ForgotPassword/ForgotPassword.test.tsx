import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { renderWithProviders } from '../../test/testUtils';
import ForgotPassword from './ForgotPassword';

vi.mock('../../api/client', () => ({
  apiClient: { post: vi.fn() },
}));
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
  },
}));

const mockedAxios = vi.mocked(apiClient);

describe('ForgotPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates email input', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ForgotPassword />);

    await user.click(screen.getByRole('button', { name: 'Reset Password' }));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email address'), 'bad-email');
    await user.tab();
    expect(await screen.findByText('Email is not valid')).toBeInTheDocument();
  });

  it('stores email and navigates to verifyCode on success', async () => {
    const user = userEvent.setup();
    mockedAxios.post.mockResolvedValueOnce({
      data: { statusMsg: 'success' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/forgotPassword" element={<ForgotPassword />} />
        <Route
          path="/forgotPassword/verifyCode"
          element={<div>Verify Code Page</div>}
        />
      </Routes>,
      { route: '/forgotPassword' },
    );

    await user.type(screen.getByLabelText('Email address'), 'user@example.com');
    await user.click(screen.getByRole('button', { name: 'Reset Password' }));

    await waitFor(() => {
      expect(screen.getByText('Verify Code Page')).toBeInTheDocument();
    });
    expect(toast.success).toHaveBeenCalledWith(
      'An email has been sent to you!',
    );
    expect(localStorage.getItem('email')).toBe('user@example.com');
  });

  it('shows server error message when request fails', async () => {
    const user = userEvent.setup();
    mockedAxios.post.mockRejectedValueOnce({
      response: { data: { message: 'User not found' } },
    });

    renderWithProviders(<ForgotPassword />);
    await user.type(
      screen.getByLabelText('Email address'),
      'missing@example.com',
    );
    await user.click(screen.getByRole('button', { name: 'Reset Password' }));

    expect(await screen.findByText('User not found')).toBeInTheDocument();
  });
});
