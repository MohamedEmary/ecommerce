import { screen } from '@testing-library/react';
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
    const renderStars = vi.fn(() => [<span key="1">*</span>]);

    renderWithProviders(
      <ProductItem
        product={sampleProduct}
        isWished={false}
        handleWishlist={handleWishlist}
      />,
      {
        cartValue: { addProduct },
        productsValue: { renderStars },
      },
    );

    expect(screen.getByText('Wireless Mouse')).toBeInTheDocument();
    expect(screen.getByText('EGP 250')).toBeInTheDocument();
    expect(screen.getByText('4.3')).toBeInTheDocument();
    expect(renderStars).toHaveBeenCalledWith(4);

    const buttons = screen.getAllByRole('button');
    expect(buttons[0].querySelector('i')).toHaveClass('far');
    await user.click(buttons[0]);
    expect(handleWishlist).toHaveBeenCalledWith('prod-1');

    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(addProduct).toHaveBeenCalledWith('prod-1');
  });

  it('renders filled heart icon when wished', () => {
    renderWithProviders(
      <ProductItem
        product={sampleProduct}
        isWished={true}
        handleWishlist={vi.fn()}
      />,
      {
        cartValue: { addProduct: vi.fn() },
        productsValue: { renderStars: () => [] },
      },
    );

    const wishlistButton = screen.getAllByRole('button')[0];
    expect(wishlistButton.querySelector('i')).toHaveClass('fas');
  });
});
