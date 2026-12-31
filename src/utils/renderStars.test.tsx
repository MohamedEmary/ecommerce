import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderStars } from './renderStars';

describe('renderStars', () => {
  it('renders 5 stars with active yellow count matching rating', () => {
    const { container } = render(<div>{renderStars(3)}</div>);
    const stars = container.querySelectorAll('svg');
    expect(stars).toHaveLength(5);
    expect(stars[0]).toHaveClass('text-yellow-300');
    expect(stars[2]).toHaveClass('text-yellow-300');
    expect(stars[3]).toHaveClass('text-gray-300');
    expect(stars[4]).toHaveClass('text-gray-300');
  });
});
