import { screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Categories from './Categories';

vi.mock('axios');
const mockedAxios = /** @type {any} */ (axios);

describe('Categories', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows spinner while categories load', () => {
    mockedAxios.get.mockImplementation(() => new Promise(() => {}));

    const { container } = renderWithProviders(<Categories />);
    expect(screen.getByText('Our Categories')).toBeInTheDocument();
    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('renders category cards after loading', async () => {
    mockedAxios.get.mockResolvedValue({
      data: {
        data: [
          {
            _id: 'cat-1',
            name: 'Books',
            title: 'Books title',
            image: 'https://img/books.png',
          },
        ],
      },
    });

    renderWithProviders(<Categories />);

    await waitFor(() => {
      expect(screen.getByText('Books')).toBeInTheDocument();
    });
    expect(screen.getByAltText('Books title')).toHaveAttribute(
      'src',
      'https://img/books.png',
    );
  });
});
