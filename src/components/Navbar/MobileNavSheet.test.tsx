import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import MobileNavSheet from './MobileNavSheet';

describe('MobileNavSheet', () => {
  it('opens navigation drawer and calls onLogout when authenticated', async () => {
    const user = userEvent.setup();
    const onLogout = vi.fn();

    render(
      <MemoryRouter>
        <MobileNavSheet
          isAuthenticated={true}
          links={[
            { to: '/', label: 'Shop All' },
            { to: '/categories', label: 'Categories' },
          ]}
          onLogout={onLogout}
        />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /menu/i }));
    expect(screen.getByRole('link', { name: 'Shop All' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /logout/i }));
    expect(onLogout).toHaveBeenCalledOnce();
  });
});
