import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BRAND } from '@/config/brand';
import { useAuth } from '@/context/Auth/authContext';

export default function Footer() {
  const { userToken } = useAuth();
  const [email, setEmail] = useState('');

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      return;
    }
    toast.success('Thanks for joining! Watch your inbox for 10% off.');
    setEmail('');
  }

  return (
    <footer className="mt-16 bg-foreground text-background">
      <div className="container py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              to="/"
              className="font-display text-3xl font-extrabold leading-none tracking-[-0.04em] text-background"
            >
              {BRAND.name}.
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-background/70">
              Get 10% off your first order plus early access to new drops.
            </p>
            <form onSubmit={handleSubscribe} className="mt-5 flex max-w-sm gap-2">
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-label="Newsletter email address"
                placeholder="Enter your email"
                className="h-10 border-background/20 bg-background/10 text-background placeholder:text-background/50"
              />
              <Button type="submit" className="h-10 px-5">
                Join
              </Button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-background/60">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-background/90">
                {userToken ? (
                  <>
                    <li>
                      <Link to="/" className="hover:underline">
                        Home
                      </Link>
                    </li>
                    <li>
                      <Link to="/categories" className="hover:underline">
                        Categories
                      </Link>
                    </li>
                    <li>
                      <Link to="/brands" className="hover:underline">
                        Brands
                      </Link>
                    </li>
                    <li>
                      <Link to="/wishlist" className="hover:underline">
                        Wishlist
                      </Link>
                    </li>
                    <li>
                      <Link to="/cart" className="hover:underline">
                        Cart
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link to="/login" className="hover:underline">
                        Login
                      </Link>
                    </li>
                    <li>
                      <Link to="/register" className="hover:underline">
                        Register
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-background/60">
                Support
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-background/90">
                <li>Shipping Info</li>
                <li>30-Day Returns</li>
                <li>Cash on Delivery</li>
                <li>Authenticity Promise</li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-background/60">
                Connect
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-background/90">
                <li>
                  <a
                    href="https://github.com/mohamedemary"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com/in/mohamedemary"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href="mailto:mohamed.ahmed.emary@gmail.com" className="hover:underline">
                    Contact
                  </a>
                </li>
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
