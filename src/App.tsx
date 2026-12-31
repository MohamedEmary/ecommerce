import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './App.css';
import RedirectIfAuthenticated from './components/RedirectIfAuthenticated/RedirectIfAuthenticated';
import AuthProvider from './context/Auth/AuthProvider';
import CartProvider from './context/Cart/CartProvider';
import ProductsProvider from './context/Products/ProductsProvider';
import WishlistProvider from './context/Wishlist/WishlistProvider';
import MainLayout from './pages/MainLayout/MainLayout';
import ProtectedRoute from './pages/ProtectedRoute/ProtectedRoute';

const Home = lazy(() => import('./pages/Home/Home'));
const Login = lazy(() => import('./pages/Login/Login'));
const Register = lazy(() => import('./pages/Register/Register'));
const ForgotPassword = lazy(
  () => import('./pages/ForgotPassword/ForgotPassword'),
);
const VerifyCode = lazy(() => import('./pages/VerifyCode/VerifyCode'));
const ResetPassword = lazy(() => import('./pages/ResetPassword/ResetPassword'));
const ProductDetails = lazy(
  () => import('./pages/ProductDetails/ProductDetails'),
);
const Checkout = lazy(() => import('./pages/Checkout/Checkout'));
const Cart = lazy(() => import('./pages/Cart/Cart'));
const Wishlist = lazy(() => import('./pages/Wishlist/Wishlist'));
const Brands = lazy(() => import('./pages/Brands/Brands'));
const Categories = lazy(() => import('./pages/Categories/Categories'));
const Search = lazy(() => import('./pages/Search/Search'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));

function createAppRouter() {
  return createBrowserRouter([
    {
      path: '',
      element: <MainLayout />,
      children: [
        {
          index: true,
          element: (
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          ),
        },
        {
          path: 'login',
          element: (
            <RedirectIfAuthenticated>
              <Login />
            </RedirectIfAuthenticated>
          ),
        },
        {
          path: 'register',
          element: (
            <RedirectIfAuthenticated>
              <Register />
            </RedirectIfAuthenticated>
          ),
        },
        {
          path: 'forgotPassword',
          element: <ForgotPassword />,
        },
        { path: 'forgotPassword/verifyCode', element: <VerifyCode /> },
        {
          path: 'forgotPassword/verifyCode/resetPassword',
          element: <ResetPassword />,
        },
        {
          path: 'product/:id',
          element: (
            <ProtectedRoute>
              <ProductDetails />
            </ProtectedRoute>
          ),
        },
        {
          path: '/checkout/:id',
          element: (
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          ),
        },
        {
          path: 'cart',
          element: (
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          ),
        },
        {
          path: 'wishlist',
          element: (
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          ),
        },
        {
          path: 'brands',
          element: (
            <ProtectedRoute>
              <Brands />
            </ProtectedRoute>
          ),
        },
        {
          path: 'categories',
          element: (
            <ProtectedRoute>
              <Categories />
            </ProtectedRoute>
          ),
        },
        {
          path: 'search',
          element: (
            <ProtectedRoute>
              <Search />
            </ProtectedRoute>
          ),
        },
        { path: '*', element: <NotFound /> },
      ],
    },
  ]);
}

function App() {
  const [queryClient] = useState(() => new QueryClient());
  const [router] = useState(() => createAppRouter());

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <CartProvider>
          <WishlistProvider>
            <ProductsProvider>
              <Toaster />
              <RouterProvider router={router} />
            </ProductsProvider>
          </WishlistProvider>
        </CartProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
