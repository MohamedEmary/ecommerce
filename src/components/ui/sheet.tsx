import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetPortal = DialogPrimitive.Portal;

export function SheetOverlay({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        'sheet-overlay fixed inset-0 z-50 bg-foreground/40 overscroll-contain',
        className,
      )}
      {...props}
    />
  );
}

interface SheetContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  side?: 'left' | 'right';
}

export function SheetContent({ side = 'right', className, children, ...props }: SheetContentProps) {
  const sideClasses =
    side === 'right'
      ? 'sheet-content-right inset-y-0 right-0 border-l border-border'
      : 'sheet-content-left inset-y-0 left-0 border-r border-border';

  return (
    <SheetPortal>
      <SheetOverlay />
      <DialogPrimitive.Content
        className={cn(
          'fixed z-50 flex h-full w-full max-w-md flex-col bg-card text-card-foreground shadow-xl overscroll-contain focus:outline-none',
          sideClasses,
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Description className="sr-only">
          Drawer dialog panel
        </DialogPrimitive.Description>
        <DialogPrimitive.Close
          aria-label="Close"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-muted text-foreground transition-colors hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </SheetPortal>
  );
}

export function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('border-b border-border px-6 py-4', className)} {...props} />;
}

export function SheetTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn(
        'font-display text-xl font-bold leading-none tracking-tight text-foreground',
        className,
      )}
      {...props}
    />
  );
}
