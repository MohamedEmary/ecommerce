import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import FreeShippingBar from './FreeShippingBar';

describe('FreeShippingBar', () => {
  it('shows remaining amount below threshold', () => {
    render(<FreeShippingBar subtotal={1443} />);
    expect(screen.getByText('Add EGP 57 more for FREE express shipping')).toBeInTheDocument();
  });

  it('shows unlocked state at or above threshold', () => {
    render(<FreeShippingBar subtotal={1600} />);
    expect(screen.getByText('You unlocked FREE express shipping!')).toBeInTheDocument();
  });
});
