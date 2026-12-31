import { Navigate } from 'react-router-dom';
import { authContext } from '../../context/Auth/Auth';
import { useContext, type PropsWithChildren } from 'react';

export default function ProtectedRoute({ children }: PropsWithChildren) {
  const { userToken } = useContext(authContext);

  if (userToken) {
    return children;
  } else {
    return <Navigate to="/login" />;
  }
}
