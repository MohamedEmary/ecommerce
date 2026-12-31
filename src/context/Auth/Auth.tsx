import {
  createContext,
  useEffect,
  useState,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
} from 'react';

export interface AuthContextValue {
  userToken: string | null;
  setUserToken: Dispatch<SetStateAction<string | null>>;
}

export const authContext = createContext<AuthContextValue>({
  userToken: null,
  setUserToken: () => undefined,
});

export default function AuthContextProvider({ children }: PropsWithChildren) {
  const [userToken, setUserToken] = useState<string | null>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    if (savedToken) {
      setUserToken(savedToken);
    }
  }, []);

  return (
    <authContext.Provider value={{ userToken, setUserToken }}>
      {children}
    </authContext.Provider>
  );
}
