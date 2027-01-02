import { Link } from 'react-router-dom';
import BrandWordmark from '@/components/BrandWordmark/BrandWordmark';
import { BRAND } from '@/config/brand';
import { useAuth } from '@/context/Auth/authContext';
import NewsletterForm from './NewsletterForm';

const AUTH_SHOP_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/categories', label: 'Categories' },
  { to: '/brands', label: 'Brands' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Cart' },
];

const GUEST_SHOP_LINKS = [
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
];

const SUPPORT_ITEMS = [
  'Shipping Info',
  '30-Day Returns',
  'Cash on Delivery',
  'Authenticity Promise',
];

const CONNECT_LINKS = [
  { href: 'https://github.com/mohamedemary', label: 'GitHub', external: true },
  { href: 'https://linkedin.com/in/mohamedemary', label: 'LinkedIn', external: true },
  { href: 'mailto:mohamed.ahmed.emary@gmail.com', label: 'Contact', external: false },
];

export default function Footer() {
  const { userToken } = useAuth();
  const shopLinks = userToken ? AUTH_SHOP_LINKS : GUEST_SHOP_LINKS;

  return (
    <footer className="mt-16 bg-foreground text-background">
      <div className="container py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to="/">
              <BrandWordmark className="text-3xl text-background" />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-background/70">
              Get 10% off your first order plus early access to new drops.
            </p>
            <NewsletterForm />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-background/60">
                Shop
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-background/90">
                {shopLinks.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-background/60">
                Support
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-background/90">
                {SUPPORT_ITEMS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-background/60">
                Connect
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-background/90">
                {CONNECT_LINKS.map(({ href, label, external }) => (
                  <li key={href}>
                    <a
                      href={href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className="hover:underline"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-background/15 pt-6 text-xs text-background/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {BRAND.name} Store. Built by Mohamed Emary.</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em]">
            Visa · Mastercard · Cash on Delivery
          </p>
        </div>
      </div>
    </footer>
  );
}
