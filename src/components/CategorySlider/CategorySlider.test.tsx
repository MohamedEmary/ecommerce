import { screen, waitFor } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { renderWithProviders } from '../../test/testUtils';
import CategorySlider from './CategorySlider';

vi.mock('../../api/client', () => ({
  apiClient: { get: vi.fn() },
}));
vi.mock('react-slick', () => ({
  default: ({ children }: PropsWithChildren) => (
    <div data-testid="slider">{children}</div>
  ),
}));

const mockedClient = vi.mocked(apiClient);

describe('CategorySlider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows spinner while categories are loading', () => {
    mockedClient.get.mockImplementation(() => new Promise(() => {}));

    const { container } = renderWithProviders(<CategorySlider />);
    expect(screen.getByText('Popular Categories')).toBeInTheDocument();
    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('renders categories inside slider after loading', async () => {
    mockedClient.get.mockResolvedValue({
      data: {
        data: [
          { _id: 'c1', name: 'Electronics', image: 'https://img/e.png' },
          { _id: 'c2', name: 'Fashion', image: 'https://img/f.png' },
        ],
      },
    });

    renderWithProviders(<CategorySlider />);

    await waitFor(() => {
      expect(screen.getByText('Electronics')).toBeInTheDocument();
    });
    expect(mockedClient.get).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Fashion')).toBeInTheDocument();
    expect(screen.getByAltText('Electronics')).toHaveAttribute(
      'src',
      'https://img/e.png',
    );
  });
});
