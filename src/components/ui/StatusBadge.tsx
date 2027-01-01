import { AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';

import { cn } from '@/src/lib/cn';

type BadgeVariant = 'valid' | 'invalid' | 'warning' | 'duplicate' | 'split' | 'legacy' | 'regional' | 'current';

const VARIANT_CLASSES: Readonly<Record<BadgeVariant, string>> = {
  valid: 'bg-teal-soft text-teal',
  invalid: 'bg-error-soft text-error',
  warning: 'bg-amber-soft text-amber-ink',
  duplicate: 'bg-amber-soft text-amber-ink',
  split: 'bg-info-soft text-info',
  legacy: 'bg-amber-soft text-amber-ink',
  regional: 'bg-subtle text-ink-secondary',
  current: 'bg-teal-soft text-teal',
};

interface StatusBadgeProps {
  readonly variant: BadgeVariant;
  readonly label: string;
  readonly showIcon?: boolean;
  readonly className?: string;
}

export function StatusBadge({
  variant,
  label,
  showIcon = false,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {showIcon && variant === 'valid' && (
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      {showIcon && variant === 'invalid' && (
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      {showIcon && variant === 'warning' && (
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      {label}
    </span>
  );
}
