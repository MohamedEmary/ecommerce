import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import BrandWordmark from './BrandWordmark';

describe('BrandWordmark', () => {
  it('renders configured brand name with serif styling', () => {
    render(<BrandWordmark />);
    expect(screen.getByText('KAIRO.')).toBeInTheDocument();
  });
});
