import type { ComponentProps, ReactNode } from 'react';
import { CircleCheck, CircleX, Info, Lightbulb, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

type CalloutType = 'info' | 'tip' | 'warn' | 'warning' | 'error' | 'success' | 'idea';

/*
 * Replaces Fumadocs' Callout, with the same props. Each type sets one hue, `--callout`, in
 * global.css; the fill, border, icon and title are derived from it there.
 */
const icons = {
  info: Info,
  warning: TriangleAlert,
  error: CircleX,
  success: CircleCheck,
  idea: Lightbulb,
};

function resolveType(type: CalloutType): keyof typeof icons {
  if (type === 'warn') return 'warning';
  if (type === 'tip') return 'info';
  return type;
}

export function Callout({
  type = 'info',
  title,
  icon,
  className,
  children,
  ...props
}: {
  type?: CalloutType;
  title?: ReactNode;
  icon?: ReactNode;
} & Omit<ComponentProps<'div'>, 'title'>) {
  const resolved = resolveType(type);
  const Icon = icons[resolved];

  return (
    <div className={cn('callout', className)} data-type={resolved} {...props}>
      <span className="callout-icon" aria-hidden>
        {icon ?? <Icon className="size-4" strokeWidth={2} />}
      </span>
      <div className="callout-body">
        {title && <p className="callout-title">{title}</p>}
        <div className="callout-content prose-no-margin">{children}</div>
      </div>
    </div>
  );
}
