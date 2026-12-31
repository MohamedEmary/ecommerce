import { useState, type PropsWithChildren } from 'react';
import { authContext } from './authContext';

export default function AuthProvider({ children }: PropsWithChildren) {
  const [userToken, setUserToken] = useState<string | null>(() =>
    localStorage.getItem('authToken'),
  );

  return (
    <authContext.Provider value={{ userToken, setUserToken }}>
      {children}
    </authContext.Provider>
  );
}
