import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Navbar from './Navbar';

vi.mock('flowbite', () => ({
  initFlowbite: vi.fn(),
}));

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows Login and Register links when logged out', () => {
    renderWithProviders(<Navbar />, {
      route: '/login',
      authValue: { userToken: null, setUserToken: vi.fn() },
      productsValue: { data: [], setSearchRes: vi.fn(), renderStars: vi.fn() },
    });

    expect(screen.getByRole('link', { name: /login/i })).toHaveClass(
      'text-white',
    );
    expect(screen.getByRole('link', { name: /register/i })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Search...')).not.toBeInTheDocument();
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
        productsValue: { data: products, setSearchRes, renderStars: vi.fn() },
      },
    );

    const searchInputs = screen.getAllByPlaceholderText('Search...');
    await user.type(searchInputs[0], 'shirt{Enter}');

    expect(setSearchRes).toHaveBeenCalledWith([products[0]]);
    expect(screen.getByText('Search Page')).toBeInTheDocument();
  });

  it('ignores non-Enter keys in search input', async () => {
    const user = userEvent.setup();
    const setSearchRes = vi.fn();

    renderWithProviders(<Navbar />, {
      route: '/',
      authValue: { userToken: 'token', setUserToken: vi.fn() },
      productsValue: {
        data: [
          {
            _id: '1',
            title: 'Red Shirt',
            price: 100,
            ratingsAverage: 4,
            imageCover: 'https://img/shirt.png',
          },
        ],
        setSearchRes,
        renderStars: vi.fn(),
      },
    });

    const searchInputs = screen.getAllByPlaceholderText('Search...');
    await user.type(searchInputs[0], 'red');
    expect(setSearchRes).not.toHaveBeenCalled();
  });

  it('clears token and localStorage on Logout click', async () => {
    const user = userEvent.setup();
    const setUserToken = vi.fn();
    localStorage.setItem('authToken', 'token');

    renderWithProviders(<Navbar />, {
      route: '/',
      authValue: { userToken: 'token', setUserToken },
      productsValue: { data: [], setSearchRes: vi.fn(), renderStars: vi.fn() },
    });

    await user.click(screen.getByRole('link', { name: /logout/i }));
    expect(setUserToken).toHaveBeenCalledWith(null);
    expect(localStorage.getItem('authToken')).toBeNull();
  });
});
