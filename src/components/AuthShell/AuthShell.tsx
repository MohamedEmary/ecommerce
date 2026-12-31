import type { ReactNode } from 'react';
import BrandWordmark from '@/components/BrandWordmark/BrandWordmark';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { BRAND } from '@/config/brand';

interface AuthShellProps {
  pageTitle: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function AuthShell({
  pageTitle,
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <>
      <title>{`${pageTitle} | ${BRAND.name}`}</title>
      <div className="container py-10 md:py-16">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:grid-cols-12">
          <div className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-10 text-card lg:col-span-5 lg:flex">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-primary/35 blur-3xl"
            />
            <div className="relative z-10">
              <BrandWordmark className="text-card" />
              <p className="mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-card/70">
                {BRAND.tagline}
              </p>
              <p className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em]">
                Everyday essentials, delivered fast across Egypt.
              </p>
            </div>

            <blockquote className="relative z-10 space-y-2 border-l-2 border-primary pl-4 text-sm text-card/85">
              <p>
                &ldquo;Fast checkout, genuine products, and doorstep exchange made switching to{' '}
                {BRAND.name} effortless.&rdquo;
              </p>
              <footer className="font-mono text-[11px] uppercase tracking-[0.06em] text-card/65">
                Nadia H. · Verified Buyer
              </footer>
            </blockquote>
          </div>

          <div className="flex items-center justify-center p-6 sm:p-10 lg:col-span-7">
            <Card className="w-full max-w-md border-0 shadow-none">
              <CardHeader className="px-0 pt-0">
                <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-foreground">
                  {title}
                </h1>
                <p className="text-sm text-secondary-foreground">{description}</p>
              </CardHeader>
              <CardContent className="px-0 pb-0">
                {children}
                {footer && <div className="mt-6 text-center text-sm">{footer}</div>}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
