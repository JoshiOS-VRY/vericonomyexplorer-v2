import { cn } from '@/lib/utils';

export function PageIntro({
  eyebrow,
  title,
  subtitle,
  badge,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn('desk-intro mb-5 flex flex-wrap items-end justify-between gap-4', className)}
    >
      <div className="min-w-0">
        {eyebrow ? <p className="desk-kicker mb-2">{eyebrow}</p> : null}
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-fg">{title}</h1>
          {badge}
        </div>
        {subtitle ? <p className="mt-2 max-w-2xl text-sm text-fg-muted">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  );
}
