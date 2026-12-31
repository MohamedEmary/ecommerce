import type { PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/Auth/authContext';

export default function RedirectIfAuthenticated({
  children,
}: PropsWithChildren) {
  const { userToken } = useAuth();

  if (userToken) {
    return <Navigate to="/" />;
  }
  return children;
}
