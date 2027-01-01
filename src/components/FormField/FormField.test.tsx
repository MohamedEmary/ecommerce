import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import FormField from './FormField';

describe('FormField', () => {
  it('sets aria-invalid to false and omits aria-describedby when valid', () => {
    render(<FormField id="email" label="Email address" />);
    const input = screen.getByLabelText('Email address');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('links error message via aria-describedby only when shown', () => {
    render(<FormField id="email" label="Email address" error="Email is required" />);
    const input = screen.getByLabelText('Email address');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'email-error');
    expect(screen.getByText('Email is required')).toHaveAttribute('id', 'email-error');
  });
});
