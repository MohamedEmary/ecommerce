import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Home from './Home';

vi.mock('../../components/MainSlider/MainSlider', () => ({
  default: () => <div>Main Slider Stub</div>,
}));
vi.mock('../../components/CategorySlider/CategorySlider', () => ({
  default: () => <div>Category Slider Stub</div>,
}));
vi.mock('../../components/Products/Products', () => ({
  default: () => <div>Products Stub</div>,
}));

describe('Home', () => {
  it('renders sliders and products sections', () => {
    render(<Home />);

    expect(screen.getByText('Main Slider Stub')).toBeInTheDocument();
    expect(screen.getByText('Category Slider Stub')).toBeInTheDocument();
    expect(screen.getByText('Products Stub')).toBeInTheDocument();
  });
});
