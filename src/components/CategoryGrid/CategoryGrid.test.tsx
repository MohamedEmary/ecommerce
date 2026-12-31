import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/api/client';
import { renderWithProviders } from '@/test/testUtils';
import CategoryGrid from './CategoryGrid';

vi.mock('@/api/client', () => ({
  apiClient: { get: vi.fn() },
}));

const mockedClient = vi.mocked(apiClient);

describe('CategoryGrid', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders up to four featured categories', async () => {
    mockedClient.get.mockResolvedValueOnce({
      data: {
        data: [
          { _id: '1', name: 'Men', image: 'https://img/1.png' },
          { _id: '2', name: 'Women', image: 'https://img/2.png' },
          { _id: '3', name: 'Shoes', image: 'https://img/3.png' },
          { _id: '4', name: 'Tech', image: 'https://img/4.png' },
          { _id: '5', name: 'Hidden', image: 'https://img/5.png' },
        ],
      },
    });

    renderWithProviders(<CategoryGrid />);
    expect(await screen.findByText('Men')).toBeInTheDocument();
    expect(screen.getByText('Tech')).toBeInTheDocument();
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  });

  it('shows retry state when categories fail to load', async () => {
    mockedClient.get.mockRejectedValueOnce(new Error('Network error'));

    renderWithProviders(<CategoryGrid />);
    await waitFor(() => {
      expect(screen.getByText('Could not load categories right now.')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeInTheDocument();
  });
});
