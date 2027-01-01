import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { renderWithProviders } from '../../test/testUtils';
import Categories from './Categories';

vi.mock('../../api/client', () => ({
  apiClient: { get: vi.fn() },
}));
const mockedClient = vi.mocked(apiClient);

describe('Categories', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows skeleton placeholders while categories load', () => {
    mockedClient.get.mockImplementation(() => new Promise(() => {}));

    const { container } = renderWithProviders(<Categories />);
    expect(screen.getByText('Our Categories')).toBeInTheDocument();
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(8);
  });

  it('renders category cards using category.name as alt text', async () => {
    mockedClient.get.mockResolvedValue({
      data: {
        data: [
          {
            _id: 'cat-1',
            name: 'Books',
            image: 'https://img/books.png',
          },
        ],
      },
    });

    renderWithProviders(<Categories />);

    await waitFor(() => {
      expect(screen.getByText('Books')).toBeInTheDocument();
    });
    expect(mockedClient.get).toHaveBeenCalledTimes(1);
    expect(screen.getByAltText('Books')).toHaveAttribute('src', 'https://img/books.png');
  });
});
