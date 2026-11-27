import { cn } from '@/lib/utils';

export function Figure({
  label,
  value,
  hint,
  chainId,
  className,
  valueClassName,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  chainId?: 'vrm' | 'vrc';
  className?: string;
  valueClassName?: string;
}) {
  return (
    <div
      className={cn(
        'desk-figure min-w-0 text-right',
        chainId && `desk-figure--${chainId}`,
        className
      )}
    >
      <div className="desk-figure__label">{label}</div>
      <div
        className={cn('desk-figure__value chain-hub-section__height-value text-fg', valueClassName)}
      >
        {value}
      </div>
      {hint ? <div className="mt-1 truncate text-xs text-fg-muted">{hint}</div> : null}
    </div>
  );
}
