import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { renderWithProviders } from '../../test/testUtils';
import VerifyCode from './VerifyCode';

vi.mock('../../api/client', () => ({
  apiClient: { post: vi.fn() },
}));
const mockedAxios = vi.mocked(apiClient);

describe('VerifyCode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates 6-digit reset code', async () => {
    const user = userEvent.setup();
    renderWithProviders(<VerifyCode />);

    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText('Code is required')).toBeInTheDocument();

    await user.type(screen.getByLabelText('6 Digit Code'), '123');
    await user.tab();
    expect(
      await screen.findByText('Code must be 6 digits'),
    ).toBeInTheDocument();
  });

  it('navigates to resetPassword when code is valid', async () => {
    const user = userEvent.setup();
    mockedAxios.post.mockResolvedValueOnce({
      data: { status: 'Success' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/forgotPassword/verifyCode" element={<VerifyCode />} />
        <Route
          path="/forgotPassword/verifyCode/resetPassword"
          element={<div>Reset Password Page</div>}
        />
      </Routes>,
      { route: '/forgotPassword/verifyCode' },
    );

    await user.type(screen.getByLabelText('6 Digit Code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByText('Reset Password Page')).toBeInTheDocument();
    });
  });

  it('shows server error message when code verification fails', async () => {
    const user = userEvent.setup();
    mockedAxios.post.mockRejectedValueOnce({
      response: { data: { message: 'Reset code is invalid or has expired' } },
    });

    renderWithProviders(<VerifyCode />);
    await user.type(screen.getByLabelText('6 Digit Code'), '000000');
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(
      await screen.findByText('Reset code is invalid or has expired'),
    ).toBeInTheDocument();
  });
});
