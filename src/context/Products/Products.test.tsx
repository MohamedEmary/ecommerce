import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { createTestQueryClient } from '../../test/testUtils';
import { useProducts } from './productsContext';
import ProductsProvider from './ProductsProvider';

vi.mock('../../api/client', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

const mockedClient = vi.mocked(apiClient);

function ProductsConsumer() {
  const { data, searchRes, setSearchRes } = useProducts();
  return (
    <div>
      <span data-testid="count">{data ? data.length : 'loading'}</span>
      <span data-testid="search">{searchRes ? searchRes.length : 'none'}</span>
      <button
        onClick={() =>
          setSearchRes([
            {
              _id: '1',
              title: 'Shirt',
              price: 100,
              ratingsAverage: 4,
              imageCover: 'https://img/s.png',
            },
          ])
        }
      >
        Set search
      </button>
    </div>
  );
}

describe('ProductsProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches products once via React Query and updates search results', async () => {
    const user = userEvent.setup();
    mockedClient.get.mockResolvedValue({
      data: {
        data: [
          {
            _id: '1',
            title: 'Shirt',
            price: 100,
            ratingsAverage: 4,
            imageCover: 'https://img/s.png',
          },
          {
            _id: '2',
            title: 'Hat',
            price: 50,
            ratingsAverage: 4.5,
            imageCover: 'https://img/h.png',
          },
        ],
      },
    });

    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <ProductsProvider>
          <ProductsConsumer />
        </ProductsProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('count')).toHaveTextContent('2');
    });
    expect(mockedClient.get).toHaveBeenCalledTimes(1);
    expect(mockedClient.get).toHaveBeenCalledWith('/products');

    expect(screen.getByTestId('search')).toHaveTextContent('none');
    await user.click(screen.getByRole('button', { name: 'Set search' }));
    expect(screen.getByTestId('search')).toHaveTextContent('1');
  });
});
