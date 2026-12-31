import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { renderWithProviders } from '../../test/testUtils';
import Brands from './Brands';

vi.mock('../../api/client', () => ({
  apiClient: { get: vi.fn() },
}));
const mockedClient = vi.mocked(apiClient);

describe('Brands', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows spinner while brands load', () => {
    mockedClient.get.mockImplementation(() => new Promise(() => {}));

    const { container } = renderWithProviders(<Brands />);
    expect(screen.getByText('Our Brands')).toBeInTheDocument();
    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('renders brand images after loading', async () => {
    mockedClient.get.mockResolvedValue({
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
    expect(mockedClient.get).toHaveBeenCalledTimes(1);
    expect(screen.getByAltText('Adidas')).toBeInTheDocument();
  });
});
