import { LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandWordmark from '@/components/BrandWordmark/BrandWordmark';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import NavbarSearch from './NavbarSearch';

interface NavLinkItem {
  to: string;
  label: string;
}

interface MobileNavSheetProps {
  isAuthenticated: boolean;
  links: NavLinkItem[];
  onLogout: () => void;
}

export default function MobileNavSheet({ isAuthenticated, links, onLogout }: MobileNavSheetProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="max-w-xs">
        <SheetHeader>
          <SheetTitle>
            <BrandWordmark className="text-2xl" />
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-5 p-5">
          {isAuthenticated && <NavbarSearch onSubmitted={() => setOpen(false)} />}
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {isAuthenticated ? (
            <Button
              variant="outline"
              className="mt-auto justify-start"
              onClick={() => {
                onLogout();
                setOpen(false);
              }}
              asChild
            >
              <Link to="/login">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </Link>
            </Button>
          ) : (
            <div className="mt-auto flex flex-col gap-2">
              <Button asChild onClick={() => setOpen(false)}>
                <Link to="/login">Sign In</Link>
              </Button>
              <Button variant="outline" asChild onClick={() => setOpen(false)}>
                <Link to="/register">Create Account</Link>
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
