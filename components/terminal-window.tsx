import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** A terminal frame. It keeps the dark palette in both themes, the way terminals do. */
export function TerminalWindow({
  tabs,
  children,
  className,
  style,
}: {
  tabs: ReactNode;
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={style}
      className={cn(
        'dark flex min-w-0 flex-col overflow-hidden rounded-xl border border-wire/60 text-foreground shadow-2xl shadow-black/40',
        className,
      )}
    >
      <div className="flex h-11 shrink-0 items-end justify-between bg-[#1b2226] pl-2">
        <div className="flex h-full min-w-0 items-end gap-1">{tabs}</div>
        <svg
          viewBox="0 0 96 12"
          aria-hidden
          className="mb-4 mr-4 hidden h-3 w-24 sm:block text-muted-foreground"
          fill="none"
          stroke="currentColor"
        >
          <path d="M4 6.500h10M43.500 1.500h9v9h-9zM83 1.500l9 9M92 1.500l-9 9" />
        </svg>
      </div>
      {children}
    </div>
  );
}
