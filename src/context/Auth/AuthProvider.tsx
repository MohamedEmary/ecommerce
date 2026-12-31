import { useEffect, useState, type PropsWithChildren } from 'react';
import { AUTH_UNAUTHORIZED_EVENT } from '@/api/client';
import { authContext } from './authContext';

export default function AuthProvider({ children }: PropsWithChildren) {
  const [userToken, setUserToken] = useState<string | null>(() =>
    localStorage.getItem('authToken'),
  );

  useEffect(() => {
    const handleUnauthorized = () => setUserToken(null);
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  return (
    <authContext.Provider value={{ userToken, setUserToken }}>{children}</authContext.Provider>
  );
}
