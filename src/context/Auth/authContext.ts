import {
  createContext,
  useContext,
  type Dispatch,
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

export function useAuth(): AuthContextValue {
  return useContext(authContext);
}
