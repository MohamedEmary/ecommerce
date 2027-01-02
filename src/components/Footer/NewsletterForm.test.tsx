import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import NewsletterForm from './NewsletterForm';

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
  },
}));

describe('NewsletterForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('ignores blank submissions', async () => {
    const user = userEvent.setup();
    render(<NewsletterForm />);

    await user.type(screen.getByLabelText('Newsletter email address'), '   ');
    await user.click(screen.getByRole('button', { name: 'Join' }));

    expect(toast.success).not.toHaveBeenCalled();
  });

  it('shows a confirmation toast and clears the input on submit', async () => {
    const user = userEvent.setup();
    render(<NewsletterForm />);

    const input = screen.getByLabelText('Newsletter email address');
    await user.type(input, 'shopper@example.com');
    await user.click(screen.getByRole('button', { name: 'Join' }));

    expect(toast.success).toHaveBeenCalledWith('Thanks for joining! Watch your inbox for 10% off.');
    expect(input).toHaveValue('');
  });
});
