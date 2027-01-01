import { act, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import MainLayout from './MainLayout';

vi.mock('../../components/Navbar/Navbar', () => ({
  default: () => <nav>Navbar Stub</nav>,
}));
vi.mock('../../components/CartDrawer/CartDrawer', () => ({
  default: () => <div>CartDrawer Stub</div>,
}));
vi.mock('../../components/Footer/Footer', () => ({
  default: () => <footer>Footer Stub</footer>,
}));

describe('MainLayout', () => {
  const originalOnLine = navigator.onLine;

  afterEach(() => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: originalOnLine,
    });
  });

  it('renders navbar, outlet content, footer, and toggles offline banner', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    });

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
    expect(screen.queryByText('You are offline')).not.toBeInTheDocument();

    act(() => {
      Object.defineProperty(navigator, 'onLine', {
        configurable: true,
        value: false,
      });
      window.dispatchEvent(new Event('offline'));
    });

    expect(screen.getByText('You are offline')).toBeInTheDocument();
  });
});
