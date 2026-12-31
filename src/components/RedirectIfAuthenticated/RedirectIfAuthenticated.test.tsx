import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import RedirectIfAuthenticated from './RedirectIfAuthenticated';

describe('RedirectIfAuthenticated', () => {
  it('redirects to home when userToken exists', () => {
    renderWithProviders(
      <Routes>
        <Route
          path="/login"
          element={
            <RedirectIfAuthenticated>
              <div>Login Form</div>
            </RedirectIfAuthenticated>
          }
        />
        <Route path="/" element={<div>Home Page</div>} />
      </Routes>,
      {
        route: '/login',
        authValue: { userToken: 'token', setUserToken: vi.fn() },
      },
    );

    expect(screen.getByText('Home Page')).toBeInTheDocument();
  });

  it('renders children when userToken is missing', () => {
    renderWithProviders(
      <RedirectIfAuthenticated>
        <div>Login Form</div>
      </RedirectIfAuthenticated>,
      {
        authValue: { userToken: null, setUserToken: vi.fn() },
      },
    );

    expect(screen.getByText('Login Form')).toBeInTheDocument();
  });
});
