import { useContext, type PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';
import { authContext } from '../../context/Auth/Auth';

export default function RedirectIfAuthenticated({
  children,
}: PropsWithChildren) {
  const { userToken } = useContext(authContext);

  if (userToken) {
    return <Navigate to="/" />;
  } else {
    return children;
  }
}
