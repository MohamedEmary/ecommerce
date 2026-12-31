import { screen } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import MainLayout from './MainLayout';

vi.mock('../../components/Navbar/Navbar', () => ({
  default: () => <nav>Navbar Stub</nav>,
}));
vi.mock('../../components/Footer/Footer', () => ({
  default: () => <footer>Footer Stub</footer>,
}));
vi.mock('react-detect-offline', () => ({
  Offline: ({ children }: PropsWithChildren) => (
    <div data-testid="offline">{children}</div>
  ),
}));

describe('MainLayout', () => {
  it('renders navbar, outlet content, footer, and offline notice wrapper', () => {
    renderWithProviders(
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<div>Outlet Content</div>} />
        </Route>
      </Routes>,
    );

    expect(screen.getByText('Navbar Stub')).toBeInTheDocument();
    expect(screen.getByText('Outlet Content')).toBeInTheDocument();
    expect(screen.getByText('Footer Stub')).toBeInTheDocument();
    expect(screen.getByText('You are offline')).toBeInTheDocument();
  });
});
