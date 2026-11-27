import { type HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export const Surface = forwardRef<
  HTMLElement,
  HTMLAttributes<HTMLElement> & { chainId?: 'vrm' | 'vrc' }
>(({ className, chainId, ...props }, ref) => (
  <section
    ref={ref}
    className={cn('desk-surface', chainId && `desk-surface--${chainId}`, className)}
    {...props}
  />
));
Surface.displayName = 'Surface';
