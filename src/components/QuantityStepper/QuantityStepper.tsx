import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

const SIZE_CLASSES = {
  sm: {
    container: '',
    button: 'h-8 w-8',
    icon: 'h-3.5 w-3.5',
    value: 'text-xs',
  },
  lg: {
    container: 'h-12',
    button: 'h-full w-10',
    icon: 'h-4 w-4',
    value: 'text-sm',
  },
} as const;

export default function QuantityStepper({
  value,
  onDecrease,
  onIncrease,
  size = 'sm',
  disabled = false,
  decreaseLabel = 'Decrease quantity',
  increaseLabel = 'Increase quantity',
}: QuantityStepperProps) {
  const styles = SIZE_CLASSES[size];

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-md border border-border bg-card',
        styles.container,
      )}
    >
      <button
        type="button"
        disabled={disabled}
        aria-label={decreaseLabel}
        onClick={onDecrease}
        className={cn(
          'flex items-center justify-center text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
          styles.button,
        )}
      >
        <Minus className={styles.icon} aria-hidden="true" />
      </button>
      <span className={cn('min-w-8 text-center font-semibold tabular-nums', styles.value)}>
        {value}
      </span>
      <button
        type="button"
        disabled={disabled}
        aria-label={increaseLabel}
        onClick={onIncrease}
        className={cn(
          'flex items-center justify-center text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
          styles.button,
        )}
      >
        <Plus className={styles.icon} aria-hidden="true" />
      </button>
    </div>
  );
}

interface QuantityStepperProps {
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
  size?: keyof typeof SIZE_CLASSES;
  disabled?: boolean;
  decreaseLabel?: string;
  increaseLabel?: string;
}
