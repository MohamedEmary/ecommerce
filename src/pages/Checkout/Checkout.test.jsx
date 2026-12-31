import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Checkout from './Checkout';

vi.mock('axios');
const mockedAxios = /** @type {any} */ (axios);

describe('Checkout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/' },
    });
  });

  it('shows validation errors for invalid inputs', async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Routes>
        <Route path="/checkout/:id" element={<Checkout />} />
      </Routes>,
      {
        route: '/checkout/cart-9',
        authValue: { userToken: 'tok', setUserToken: vi.fn() },
      },
    );

    await user.click(screen.getByRole('button', { name: 'Checkout' }));
    expect(await screen.findByText('Address is required')).toBeInTheDocument();
    expect(screen.getByText('Phone number is required')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Address*'), 'ab');
    await user.type(screen.getByLabelText('Phone Number*'), '12345');
    await user.tab();

    expect(
      await screen.findByText('Address must be at least 3 characters'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Phone number is not valid (01234567891)'),
    ).toBeInTheDocument();
  });

  it('submits checkout session and redirects to Stripe URL', async () => {
    const user = userEvent.setup();
    mockedAxios.request = vi.fn().mockResolvedValueOnce({
      data: {
        status: 'success',
        session: { url: 'https://checkout.stripe.com/pay/123' },
      },
    });

    renderWithProviders(
      <Routes>
        <Route path="/checkout/:id" element={<Checkout />} />
      </Routes>,
      {
        route: '/checkout/cart-9',
        authValue: { userToken: 'tok-9', setUserToken: vi.fn() },
      },
    );

    await user.type(screen.getByLabelText('Details'), 'Apt 4');
    await user.type(screen.getByLabelText('Address*'), 'Cairo');
    await user.type(screen.getByLabelText('Phone Number*'), '01012345678');
    await user.click(screen.getByRole('button', { name: 'Checkout' }));

    await waitFor(() => {
      expect(window.location.href).toBe('https://checkout.stripe.com/pay/123');
    });
    expect(mockedAxios.request).toHaveBeenCalledWith({
      method: 'post',
      url: 'https://ecommerce.routemisr.com/api/v1/orders/checkout-session/cart-9?url=https://ecommerce-nine-ivory-88.vercel.app/',
      headers: { token: 'tok-9' },
      data: { city: 'Cairo', details: 'Apt 4', phone: '01012345678' },
    });
  });

  it('does not redirect when checkout status is not success', async () => {
    const user = userEvent.setup();
    mockedAxios.request = vi
      .fn()
      .mockResolvedValueOnce({ data: { status: 'pending' } });

    renderWithProviders(
      <Routes>
        <Route path="/checkout/:id" element={<Checkout />} />
      </Routes>,
      {
        route: '/checkout/cart-9',
        authValue: { userToken: 'tok-9', setUserToken: vi.fn() },
      },
    );

    await user.type(screen.getByLabelText('Address*'), 'Giza');
    await user.type(screen.getByLabelText('Phone Number*'), '01212345678');
    await user.click(screen.getByRole('button', { name: 'Checkout' }));

    await waitFor(() => {
      expect(mockedAxios.request).toHaveBeenCalled();
    });
    expect(window.location.href).toBe('http://localhost/');
  });
});
