import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ProductGallery from './ProductGallery';

describe('ProductGallery', () => {
  it('renders discount badge, high priority first image, and switches thumbnail state', async () => {
    const user = userEvent.setup();

    render(
      <ProductGallery
        images={['https://img/a.png', 'https://img/b.png']}
        title="Sneaker"
        discountPercent={25}
      />,
    );

    expect(screen.getByText('-25% OFF')).toBeInTheDocument();
    expect(screen.getByAltText('Sneaker 1')).toHaveAttribute('fetchpriority', 'high');
    expect(screen.getByAltText('Sneaker 2')).toHaveAttribute('fetchpriority', 'low');

    const thumb2 = screen.getByRole('button', { name: 'View image 2' });
    await user.click(thumb2);
    expect(thumb2).toHaveAttribute('aria-current', 'true');
  });

  it('hides navigation arrows and thumbnails for a single image', () => {
    render(<ProductGallery images={['https://img/only.png']} title="Cap" discountPercent={null} />);

    expect(screen.getByAltText('Cap 1')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next image' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'View image 1' })).not.toBeInTheDocument();
  });

  it('renders duplicate image URLs and arrow buttons without key collisions', () => {
    render(
      <ProductGallery
        images={['https://img/dup.png', 'https://img/dup.png']}
        title="Tee"
        discountPercent={null}
      />,
    );

    expect(screen.getByAltText('Tee 1')).toBeInTheDocument();
    expect(screen.getByAltText('Tee 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous image' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next image' })).toBeInTheDocument();
  });
});
