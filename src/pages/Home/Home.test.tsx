import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Home from './Home';

vi.mock('@/components/StoreHero/StoreHero', () => ({
  default: () => <div>StoreHero Stub</div>,
}));
vi.mock('@/components/TrustStrip/TrustStrip', () => ({
  default: () => <div>TrustStrip Stub</div>,
}));
vi.mock('@/components/CategoryGrid/CategoryGrid', () => ({
  default: () => <div>CategoryGrid Stub</div>,
}));
vi.mock('@/components/Products/Products', () => ({
  default: () => <div>Products Stub</div>,
}));
vi.mock('@/components/PromoBanner/PromoBanner', () => ({
  default: () => <div>PromoBanner Stub</div>,
}));
vi.mock('@/components/BrandStrip/BrandStrip', () => ({
  default: () => <div>BrandStrip Stub</div>,
}));

describe('Home', () => {
  it('renders storefront sections in order', () => {
    renderWithProviders(<Home />);

    expect(screen.getByText('StoreHero Stub')).toBeInTheDocument();
    expect(screen.getByText('TrustStrip Stub')).toBeInTheDocument();
    expect(screen.getByText('CategoryGrid Stub')).toBeInTheDocument();
    expect(screen.getByText('Products Stub')).toBeInTheDocument();
    expect(screen.getByText('PromoBanner Stub')).toBeInTheDocument();
    expect(screen.getByText('BrandStrip Stub')).toBeInTheDocument();
  });
});
