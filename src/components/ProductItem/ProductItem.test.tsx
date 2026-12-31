import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import ProductItem from './ProductItem';

const sampleProduct = {
  _id: 'prod-1',
  title: 'Wireless Mouse',
  price: 250,
  ratingsAverage: 4.3,
  imageCover: 'https://img/mouse.png',
};

describe('ProductItem', () => {
  it('renders product details and calls cart and wishlist handlers', async () => {
    const user = userEvent.setup();
    const addProduct = vi.fn();
    const handleWishlist = vi.fn();

    renderWithProviders(
      <ProductItem product={sampleProduct} isWished={false} handleWishlist={handleWishlist} />,
      {
        cartValue: { addProduct },
      },
    );

    expect(screen.getByText('Wireless Mouse')).toBeInTheDocument();
    expect(screen.getByText('EGP 250')).toBeInTheDocument();
    expect(screen.getByText('4.3')).toBeInTheDocument();
    for (const link of screen.getAllByRole('link', { name: 'Wireless Mouse' })) {
      expect(link).toHaveAttribute('href', '/product/prod-1');
    }

    const wishlistButton = screen.getByRole('button', { name: 'Add to wishlist' });
    expect(wishlistButton.querySelector('i')).toHaveClass('far');
    await user.click(wishlistButton);
    expect(handleWishlist).toHaveBeenCalledWith('prod-1');

    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(addProduct).toHaveBeenCalledWith('prod-1');
  });

  it('renders filled heart icon when wished', () => {
    renderWithProviders(
      <ProductItem product={sampleProduct} isWished={true} handleWishlist={vi.fn()} />,
      {
        cartValue: { addProduct: vi.fn() },
      },
    );

    const wishlistButton = screen.getByRole('button', { name: 'Remove from wishlist' });
    expect(wishlistButton.querySelector('i')).toHaveClass('fas');
  });

  it('shows placeholder when product image fails to load', () => {
    renderWithProviders(
      <ProductItem product={sampleProduct} isWished={false} handleWishlist={vi.fn()} />,
      {
        cartValue: { addProduct: vi.fn() },
      },
    );

    const img = screen.getByRole('img', { name: 'Wireless Mouse' });
    fireEvent.error(img);

    expect(screen.queryByRole('img', { name: 'Wireless Mouse' })).not.toBeInTheDocument();
    expect(document.querySelector('.fa-image')).toBeInTheDocument();
  });
});
