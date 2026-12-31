import { useQueryClient } from '@tanstack/react-query';
import { Heart, LogOut, ShoppingBag, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import BrandWordmark from '@/components/BrandWordmark/BrandWordmark';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/Auth/authContext';
import { useCart } from '@/context/Cart/cartContext';
import { useProducts } from '@/context/Products/productsContext';
import { useWishlist } from '@/context/Wishlist/wishlistContext';
import MobileNavSheet from './MobileNavSheet';
import NavbarSearch from './NavbarSearch';

const AUTH_NAV_LINKS = [
  { to: '/', label: 'Shop All' },
  { to: '/categories', label: 'Categories' },
  { to: '/brands', label: 'Brands' },
];

export default function Navbar() {
  const { userToken, setUserToken } = useAuth();
  const { itemCount, openDrawer, closeDrawer } = useCart();
  const { wishlistIds } = useWishlist();
  const { setSearchRes } = useProducts();
  const queryClient = useQueryClient();
  const location = useLocation();

  function logout() {
    localStorage.removeItem('authToken');
    setUserToken(null);
    closeDrawer();
    setSearchRes(null);
    queryClient.removeQueries({ queryKey: ['cart'] });
    queryClient.removeQueries({ queryKey: ['wishlist'] });
  }

  const navLinks = userToken
    ? AUTH_NAV_LINKS
    : [
        { to: '/login', label: 'Login' },
        { to: '/register', label: 'Register' },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4 lg:h-[74px]">
        <div className="flex items-center gap-2 lg:gap-8">
          <MobileNavSheet isAuthenticated={Boolean(userToken)} links={navLinks} onLogout={logout} />
          <Link to="/" className="shrink-0">
            <BrandWordmark className="text-2xl lg:text-3xl" />
          </Link>
          {userToken && (
            <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
              {AUTH_NAV_LINKS.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={isActive ? 'page' : undefined}
                    className={`text-sm font-medium transition-colors ${
                      isActive ? 'text-primary' : 'text-foreground hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {userToken && <NavbarSearch className="hidden max-w-md flex-1 lg:block" />}

        <div className="flex items-center gap-2">
          {userToken ? (
            <>
              <Button variant="outline" size="icon" className="relative rounded-full" asChild>
                <Link to="/wishlist" aria-label={`Wishlist (${wishlistIds.size})`}>
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  {wishlistIds.size > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground tabular-nums">
                      {wishlistIds.size}
                    </span>
                  )}
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="hidden gap-2 rounded-full pl-1.5 sm:inline-flex"
                asChild
              >
                <Link to="/login" onClick={logout}>
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-foreground"
                  >
                    <User className="h-3.5 w-3.5" />
                  </span>
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Logout
                </Link>
              </Button>
              <Button
                onClick={openDrawer}
                className="rounded-full px-3.5 tabular-nums sm:px-4"
                aria-label={`Open bag (${itemCount})`}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Bag</span>
                <span>({itemCount})</span>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/login">Login</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/register">Register</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
