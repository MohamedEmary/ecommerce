import { screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Brands from './Brands';

vi.mock('axios');
const mockedAxios = /** @type {any} */ (axios);

describe('Brands', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows spinner while brands load', () => {
    mockedAxios.get.mockImplementation(() => new Promise(() => {}));

    const { container } = renderWithProviders(<Brands />);
    expect(screen.getByText('Our Brands')).toBeInTheDocument();
    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('renders brand images after loading', async () => {
    mockedAxios.get.mockResolvedValue({
      data: {
        data: [
          { _id: 'b1', name: 'Nike', image: 'https://img/nike.png' },
          { _id: 'b2', name: 'Adidas', image: 'https://img/adidas.png' },
        ],
      },
    });

    renderWithProviders(<Brands />);

    await waitFor(() => {
      expect(screen.getByAltText('Nike')).toHaveAttribute(
        'src',
        'https://img/nike.png',
      );
    });
    expect(screen.getByAltText('Adidas')).toBeInTheDocument();
  });
});
