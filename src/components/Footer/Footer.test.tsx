import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Footer from './Footer';

describe('Footer', () => {
  it('shows Login and Register links when logged out', () => {
    renderWithProviders(<Footer />, {
      authValue: { userToken: null, setUserToken: vi.fn() },
    });

    expect(screen.getByRole('link', { name: /login/i })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(screen.getByRole('link', { name: /register/i })).toHaveAttribute(
      'href',
      '/register',
    );
    expect(
      screen.queryByRole('link', { name: /cart/i }),
    ).not.toBeInTheDocument();
  });

  it('shows app navigation links when logged in', () => {
    renderWithProviders(<Footer />, {
      authValue: { userToken: 'token', setUserToken: vi.fn() },
    });

    expect(screen.getByRole('link', { name: /home/i })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByRole('link', { name: /wishlist/i })).toHaveAttribute(
      'href',
      '/wishlist',
    );
    expect(screen.getByRole('link', { name: /cart/i })).toHaveAttribute(
      'href',
      '/cart',
    );
    expect(screen.getByRole('link', { name: /brands/i })).toHaveAttribute(
      'href',
      '/brands',
    );
    expect(screen.getByRole('link', { name: /categories/i })).toHaveAttribute(
      'href',
      '/categories',
    );
  });
});
