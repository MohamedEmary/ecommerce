import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import AuthShell from './AuthShell';

describe('AuthShell', () => {
  it('renders heading, description, children, and optional footer', () => {
    render(
      <MemoryRouter>
        <AuthShell
          pageTitle="Login"
          title="Welcome back"
          description="Sign in to continue."
          footer={<a href="/register">Create an account</a>}
        >
          <p>Form body</p>
        </AuthShell>
      </MemoryRouter>,
    );

    expect(screen.getByText('Welcome back')).toBeInTheDocument();
    expect(screen.getByText('Sign in to continue.')).toBeInTheDocument();
    expect(screen.getByText('Form body')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/register',
    );
  });
});
