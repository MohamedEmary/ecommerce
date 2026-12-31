import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useContext } from 'react';
import { describe, expect, it } from 'vitest';
import AuthContextProvider, { authContext } from './Auth';

function AuthConsumer() {
  const { userToken, setUserToken } = useContext(authContext);
  return (
    <div>
      <span data-testid="token">{userToken ?? 'none'}</span>
      <button onClick={() => setUserToken('new-token')}>Set token</button>
    </div>
  );
}

describe('AuthContextProvider', () => {
  it('starts with null token when localStorage is empty', () => {
    render(
      <AuthContextProvider>
        <AuthConsumer />
      </AuthContextProvider>,
    );

    expect(screen.getByTestId('token')).toHaveTextContent('none');
  });

  it('loads authToken from localStorage on mount', async () => {
    localStorage.setItem('authToken', 'saved-token');

    render(
      <AuthContextProvider>
        <AuthConsumer />
      </AuthContextProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('token')).toHaveTextContent('saved-token');
    });
  });

  it('updates userToken via setUserToken', async () => {
    const user = userEvent.setup();

    render(
      <AuthContextProvider>
        <AuthConsumer />
      </AuthContextProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Set token' }));
    expect(screen.getByTestId('token')).toHaveTextContent('new-token');
  });
});
