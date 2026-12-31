import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useAuth } from './authContext';
import AuthProvider from './AuthProvider';

function AuthConsumer() {
  const { userToken, setUserToken } = useAuth();
  return (
    <div>
      <span data-testid="token">{userToken ?? 'none'}</span>
      <button onClick={() => setUserToken('new-token')}>Set token</button>
    </div>
  );
}

describe('AuthProvider', () => {
  it('starts with null token when localStorage is empty', () => {
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId('token')).toHaveTextContent('none');
  });

  it('loads authToken synchronously from localStorage on initial render', () => {
    localStorage.setItem('authToken', 'saved-token');

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId('token')).toHaveTextContent('saved-token');
  });

  it('updates userToken via setUserToken', async () => {
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Set token' }));
    expect(screen.getByTestId('token')).toHaveTextContent('new-token');
  });
});
