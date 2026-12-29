'use client';

import { useEffect, useState } from 'react';
import { Briefcase, Check, Clock, Copy, MapPin, Rocket } from 'lucide-react';
import { site } from '@/lib/site';

const ZONE = 'Africa/Lagos'; // the time zone name for all of Nigeria

/** Nigeria is UTC+1 all year, so the visitor's own offset is all that is needed. */
function gap(now: Date) {
  const minutes = 60 + now.getTimezoneOffset();
  if (minutes === 0) return 'same time as you';
  const h = Math.floor(Math.abs(minutes) / 60);
  const m = Math.abs(minutes) % 60;
  return `${h ? `${h}h` : ''}${h && m ? ' ' : ''}${m ? `${m}m` : ''} ${minutes > 0 ? 'ahead of' : 'behind'} you`;
}

export function QuickFacts() {
  const [now, setNow] = useState<Date | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const facts = [
    { icon: Briefcase, label: 'Role', value: 'Backend software engineer' },
    { icon: Rocket, label: 'Looking for', value: 'Backend or full stack, remote or on-site' },
    { icon: MapPin, label: 'Based in', value: 'Nigeria' },
    {
      icon: Clock,
      label: 'My time',
      value: now ? (
        <>
          <span className="tabular-nums">
            {now.toLocaleTimeString('en-GB', { timeZone: ZONE })}
          </span>
          <span className="font-normal text-muted-foreground">, {gap(now)}</span>
        </>
      ) : (
        'West Africa Time'
      ),
    },
  ];

  return (
    <div className="grid border-t sm:grid-cols-2">
      <dl className="contents">
        {facts.map(({ icon: Icon, label, value }, i) => (
          <div
            key={label}
            className={`flex items-center gap-3 border-b px-5 py-3 sm:px-8 ${i % 2 === 0 ? 'sm:border-r' : ''}`}
          >
            <Icon className="h-4 w-4 shrink-0 text-signal" aria-hidden />
            <dt className="sr-only">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard.writeText(site.email).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          })
        }
        className="group flex min-h-[3rem] items-center gap-3 px-5 text-left font-semibold transition-colors duration-150 hover:bg-accent sm:col-span-2 sm:px-8"
      >
        {copied ? (
          <Check className="h-4 w-4 shrink-0 text-ok" aria-hidden />
        ) : (
          <Copy className="h-4 w-4 shrink-0 text-signal" aria-hidden />
        )}
        <span className="min-w-0 truncate">{site.email}</span>
        <span
          aria-live="polite"
          className="ml-auto shrink-0 text-sm font-normal text-muted-foreground"
        >
          {copied ? 'Copied' : 'Copy'}
        </span>
      </button>
    </div>
  );
}
