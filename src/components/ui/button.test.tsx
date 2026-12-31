import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('defaults to type button and supports asChild links', () => {
    const { rerender } = render(<Button>Shop</Button>);
    expect(screen.getByRole('button', { name: 'Shop' })).toHaveAttribute('type', 'button');

    rerender(
      <Button asChild>
        <a href="/cart">Go to Bag</a>
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'Go to Bag' })).toHaveAttribute('href', '/cart');
  });
});
