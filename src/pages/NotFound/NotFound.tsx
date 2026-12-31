import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { BRAND } from '@/config/brand';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <>
      <title>{`Not Found | ${BRAND.name}`}</title>
      <div className="container grid min-h-[60vh] place-items-center py-20 text-center">
        <div className="max-w-md space-y-5">
          <p className="font-mono text-sm font-semibold text-primary">404</p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Page not found
          </h1>
          <p className="text-base text-secondary-foreground">
            Sorry, we could not find the page you are looking for.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button asChild>
              <Link to="/">Take me home</Link>
            </Button>
            <Button variant="ghost" onClick={() => navigate(-1)}>
              Go back →
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
