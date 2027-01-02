import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import QuantityStepper from './QuantityStepper';

describe('QuantityStepper', () => {
  it('renders current value and calls decrease and increase handlers', async () => {
    const user = userEvent.setup();
    const onDecrease = vi.fn();
    const onIncrease = vi.fn();

    render(
      <QuantityStepper
        value={3}
        onDecrease={onDecrease}
        onIncrease={onIncrease}
        decreaseLabel="Decrease shoe count"
        increaseLabel="Increase shoe count"
      />,
    );

    expect(screen.getByText('3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Decrease shoe count' }));
    await user.click(screen.getByRole('button', { name: 'Increase shoe count' }));

    expect(onDecrease).toHaveBeenCalledOnce();
    expect(onIncrease).toHaveBeenCalledOnce();
  });

  it('disables both buttons when disabled is true', () => {
    render(<QuantityStepper value={1} disabled onDecrease={vi.fn()} onIncrease={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toBeDisabled();
  });
});
