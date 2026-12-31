import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MainSlider from './MainSlider';

vi.mock('react-slick', () => ({
  default: ({ children }) => <div data-testid="main-slider">{children}</div>,
}));

describe('MainSlider', () => {
  it('renders carousel images and side banner images', () => {
    const { container } = render(<MainSlider />);

    expect(screen.getByTestId('main-slider')).toBeInTheDocument();
    expect(container.querySelectorAll('img')).toHaveLength(5);
  });
});
