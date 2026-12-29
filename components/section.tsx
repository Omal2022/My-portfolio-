import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** The strip between sections: a line running the width of the screen with a packet on it. */
export function Bus() {
  return (
    <div aria-hidden className="bus">
      <span />
    </div>
  );
}

export function Section({
  id,
  title,
  aside,
  children,
  className,
}: {
  id?: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={className}>
      <Bus />
      <div className="ruled shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5">
        <h2 className="section-title">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** A full-width row inside the frame, closed by a hairline. */
export function Row({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('shell border-b py-8 last:border-b-0 sm:py-10', className)}>{children}</div>
  );
}
