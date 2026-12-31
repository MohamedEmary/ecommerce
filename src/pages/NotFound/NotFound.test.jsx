import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NotFound from './NotFound';

describe('NotFound', () => {
  it('renders 404 message and handles Go back click', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/', '/unknown']} initialIndex={1}>
        <Routes>
          <Route path="/" element={<div>Previous Page</div>} />
          <Route path="/unknown" element={<NotFound />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('Page not found')).toBeInTheDocument();

    await user.click(screen.getByText(/go back/i));
    expect(screen.getByText('Previous Page')).toBeInTheDocument();
  });
});
