'use client';

import { useEffect, useState } from 'react';
import { navItems } from '@/lib/site';
import { useCurrentSection } from '@/lib/use-section';
import { cn } from '@/lib/utils';

const spans = [{ name: 'Intro', href: '' }, ...navItems];

const duration = (s: number) =>
  s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;

/**
 * The page index, drawn as a request trace: every section is a span, and its bar grows
 * with the time spent reading it. Nothing is stored or sent.
 */
export function VisitTrace() {
  const current = useCurrentSection();
  const [seconds, setSeconds] = useState<Record<string, number>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return;
      setSeconds((prev) => ({ ...prev, [current]: (prev[current] ?? 0) + 1 }));
    }, 1000);
    return () => clearInterval(timer);
  }, [current]);

  const longest = Math.max(20, ...Object.values(seconds));
  const total = Object.values(seconds).reduce((a, b) => a + b, 0);

  return (
    <nav
      aria-label="Sections"
      className="sticky top-16 col-start-3 row-start-1 hidden w-52 self-start pl-4 pt-20 text-sm xl:block"
    >
      {/* Solid, so the page lines pass behind the text */}
      <div className="bg-background p-3">
        <p className="font-semibold">Your visit, traced</p>
        <ul className="mt-3">
          {spans.map(({ name, href }) => {
            const on = current === href;
            const spent = seconds[href] ?? 0;
            return (
              <li key={name}>
                <a
                  href={href || '#top'}
                  aria-current={on ? 'true' : undefined}
                  className={cn(
                    'block py-1.5 transition-colors duration-150 hover:text-foreground',
                    on ? 'font-semibold text-foreground' : 'text-muted-foreground',
                  )}
                >
                  <span className="flex justify-between">
                    {name}
                    <span
                      aria-hidden
                      className="font-mono text-xs font-normal tabular-nums leading-5"
                    >
                      {spent > 0 && duration(spent)}
                    </span>
                  </span>
                  <span aria-hidden className="mt-1 block h-[3px] overflow-hidden bg-border">
                    <span
                      className={cn(
                        'block h-full origin-left transition-transform duration-1000 ease-linear motion-reduce:transition-none',
                        on ? 'bg-signal' : 'bg-wire',
                      )}
                      style={{ transform: `scaleX(${spent / longest})` }}
                    />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <p
          aria-hidden
          className="mt-3 flex justify-between border-t pt-2 font-mono text-xs tabular-nums"
        >
          <span className="text-muted-foreground">Total</span>
          {duration(total)}
        </p>
      </div>
    </nav>
  );
}
