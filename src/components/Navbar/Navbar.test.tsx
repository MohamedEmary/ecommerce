import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Navbar from './Navbar';

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows Login and Register links when logged out', () => {
    renderWithProviders(<Navbar />, {
      route: '/login',
      authValue: { userToken: null, setUserToken: vi.fn() },
      productsValue: { data: [], setSearchRes: vi.fn() },
    });

    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument();
    expect(
      screen.queryByPlaceholderText('Search 50+ products & brands...'),
    ).not.toBeInTheDocument();
  });

  it('filters products on Enter and navigates to /search', async () => {
    const user = userEvent.setup();
    const setSearchRes = vi.fn();
    const products = [
      {
        _id: '1',
        title: 'Red Shirt',
        price: 100,
        ratingsAverage: 4,
        imageCover: 'https://img/shirt.png',
      },
      {
        _id: '2',
        title: 'Blue Jeans',
        price: 200,
        ratingsAverage: 4.5,
        imageCover: 'https://img/jeans.png',
      },
    ];

    renderWithProviders(
      <Routes>
        <Route path="/" element={<Navbar />} />
        <Route path="/search" element={<div>Search Page</div>} />
      </Routes>,
      {
        route: '/',
        authValue: { userToken: 'token', setUserToken: vi.fn() },
        productsValue: { data: products, setSearchRes },
      },
    );

    const searchInput = screen.getByPlaceholderText('Search 50+ products & brands...');
    await user.type(searchInput, 'shirt{Enter}');

    expect(setSearchRes).toHaveBeenCalledWith([products[0]]);
    expect(screen.getByText('Search Page')).toBeInTheDocument();
  });

  it('opens cart drawer when Bag button is clicked', async () => {
    const user = userEvent.setup();
    const openDrawer = vi.fn();

    renderWithProviders(<Navbar />, {
      route: '/',
      authValue: { userToken: 'token', setUserToken: vi.fn() },
      cartValue: { itemCount: 2, openDrawer },
      productsValue: { data: [], setSearchRes: vi.fn() },
    });

    await user.click(screen.getByRole('button', { name: 'Open bag (2)' }));
    expect(openDrawer).toHaveBeenCalledOnce();
  });

  it('clears token and localStorage on Logout click', async () => {
    const user = userEvent.setup();
    const setUserToken = vi.fn();
    localStorage.setItem('authToken', 'token');

    renderWithProviders(<Navbar />, {
      route: '/',
      authValue: { userToken: 'token', setUserToken },
      productsValue: { data: [], setSearchRes: vi.fn() },
    });

    await user.click(screen.getByRole('link', { name: /logout/i }));
    expect(setUserToken).toHaveBeenCalledWith(null);
    expect(localStorage.getItem('authToken')).toBeNull();
  });
});
