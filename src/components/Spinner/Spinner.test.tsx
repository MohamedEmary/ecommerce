import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Spinner from './Spinner';

describe('Spinner', () => {
  it('renders loader container and span', () => {
    const { container } = render(<Spinner />);
    const loader = container.querySelector('span');
    expect(loader).toBeInTheDocument();
    expect(loader?.className).toBeTruthy();
  });
});
