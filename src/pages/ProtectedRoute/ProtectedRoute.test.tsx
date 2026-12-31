import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import ProtectedRoute from './ProtectedRoute';

describe('ProtectedRoute', () => {
  it('renders children when userToken is present', () => {
    renderWithProviders(
      <ProtectedRoute>
        <div>Secret Content</div>
      </ProtectedRoute>,
      {
        authValue: { userToken: 'token', setUserToken: vi.fn() },
      },
    );

    expect(screen.getByText('Secret Content')).toBeInTheDocument();
  });

  it('redirects to /login when userToken is missing', () => {
    renderWithProviders(
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <div>Secret Content</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<div>Login Page</div>} />
      </Routes>,
      {
        route: '/',
        authValue: { userToken: null, setUserToken: vi.fn() },
      },
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });
});
