import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-primary-soft text-primary border border-primary-soft-border',
        solid: 'bg-primary text-primary-foreground',
        secondary: 'bg-foreground text-background',
        sale: 'bg-destructive text-destructive-foreground',
        outline:
          'border border-border bg-card text-foreground font-sans text-xs normal-case tracking-normal',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
