import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import { useContext } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient } from '../../test/testUtils';
import ProductsContextProvider, { productsContext } from './Products';

vi.mock('axios');
const mockedAxios = vi.mocked(axios, true);

function ProductsConsumer() {
  const { data, searchRes, setSearchRes, renderStars } =
    useContext(productsContext);
  return (
    <div>
      <span data-testid="count">{data ? data.length : 'loading'}</span>
      <span data-testid="search">{searchRes ? searchRes.length : 'none'}</span>
      <div data-testid="stars">{renderStars(3)}</div>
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

describe('ProductsContextProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches products, renders stars, and updates search results', async () => {
    const user = userEvent.setup();
    mockedAxios.get.mockResolvedValue({
      data: {
        data: [
          { _id: '1', title: 'Shirt' },
          { _id: '2', title: 'Hat' },
        ],
      },
    });

    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <ProductsContextProvider>
          <ProductsConsumer />
        </ProductsContextProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('count')).toHaveTextContent('2');
    });

    const stars = screen.getByTestId('stars').querySelectorAll('svg');
    expect(stars).toHaveLength(5);
    expect(stars[0]).toHaveClass('text-yellow-300');
    expect(stars[4]).toHaveClass('text-gray-300');

    expect(screen.getByTestId('search')).toHaveTextContent('none');
    await user.click(screen.getByRole('button', { name: 'Set search' }));
    expect(screen.getByTestId('search')).toHaveTextContent('1');
  });
});
