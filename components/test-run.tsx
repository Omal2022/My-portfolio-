'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Bug, Check, LoaderCircle, Play, Rocket, X } from 'lucide-react';
import { TerminalWindow } from '@/components/terminal-window';
import {
  fillLetter,
  fitCanvas,
  frameLoop,
  motionPaused,
  onThemeChange,
  themeColor,
} from '@/lib/canvas';
import { outlineFont, outlines } from '@/lib/name-outlines';
import { cn } from '@/lib/utils';

const suites = [
  { name: 'wallets', tests: 84, bug: 'a wallet went below zero' },
  { name: 'transactions', tests: 78, bug: 'transfer posted without its matching credit' },
  { name: 'kyc', tests: 66, bug: 'unverified user opened a wallet' },
  { name: 'cards', tests: 72, bug: 'fee charged twice on one payment' },
  { name: 'savings', tests: 64, bug: 'interest added twice in one day' },
  { name: 'business-suite', tests: 58, bug: 'mock data returned by a production API' },
  { name: 'admin', tests: 46, bug: 'support role could read every wallet' },
  { name: 'feature-flags', tests: 32, bug: 'loans visible while the flag is off' },
];
const TOTAL = suites.reduce((n, s) => n + s.tests, 0);
const BROKEN_TESTS = 3;

// The order tests finish in: a few suites at a time, like parallel workers.
const order = suites
  .flatMap((s, suite) =>
    Array.from({ length: s.tests }, (_, i) => ({ suite, i, at: suite * 26 + (i / s.tests) * 95 })),
  )
  .sort((a, b) => a.at - b.at);

/** The last few tests of the broken suite are the ones that fail. */
const fails = (t: (typeof order)[number], broken: number | null) =>
  t.suite === broken && t.i >= suites[broken].tests - BROKEN_TESTS;

type Dot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  a: number;
  r: number;
};

/** 500 tests drift like a galaxy. Each one that passes flies into place, and together they spell the total. */
function Galaxy({
  done,
  broken,
  focus,
}: {
  done: number;
  broken: number | null;
  focus: number | null;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ done, broken, focus });
  live.current = { done, broken, focus };

  useEffect(() => {
    const canvas = ref.current!;
    const box = canvas.parentElement!;
    let ctx: CanvasRenderingContext2D;
    let w = 0;
    let h = 0;
    let size = 5;
    let colors = { ok: '', err: '', idle: '', signal: '' };
    let time = 0;
    let dots: Dot[] = order.map((_, i) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
      a: i * 2.39996,
      r: Math.sqrt((i + 20) / (TOTAL + 20)),
    }));

    const theme = () => {
      colors = {
        ok: themeColor(canvas, 'ok'),
        err: themeColor(canvas, 'err'),
        idle: themeColor(canvas, 'db'),
        signal: themeColor(canvas, 'signal'),
      };
    };

    const orbit = (d: Dot) => {
      const spin = d.a + (time * 0.00022) / (0.25 + d.r);
      return [
        w / 2 + Math.cos(spin) * d.r * w * 0.47,
        h / 2 + Math.sin(spin) * d.r * h * 0.44,
      ] as const;
    };

    const layout = () => {
      w = box.clientWidth;
      h = box.clientHeight;
      ctx = fitCanvas(canvas, w, h);
      const probe = document.createElement('canvas');
      probe.width = w;
      probe.height = h;
      const p = probe.getContext('2d', { willReadFrequently: true })!;
      const letters = '500+'.split('');
      const em = letters.reduce((sum, c) => sum + outlines[c].width, 0) / outlineFont.unitsPerEm;
      const px = Math.min((w * 0.88) / em, h * 0.9);
      let x = (w - em * px) / 2;
      letters.forEach((letter) => {
        fillLetter(p, letter, x, h / 2 + px * 0.35, px);
        x += (outlines[letter].width / outlineFont.unitsPerEm) * px;
      });
      const data = p.getImageData(0, 0, w, h).data;
      let spots: [number, number][] = [];
      for (let gap = 16; gap > 2 && spots.length < TOTAL; gap -= 0.25) {
        spots = [];
        for (let y = gap / 2; y < h; y += gap) {
          for (let x = gap / 2; x < w; x += gap) {
            if (data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128) spots.push([x, y]);
          }
        }
        size = gap * 0.68;
      }
      dots.forEach((d, i) => {
        // A stride coprime with the total scatters arrivals across the whole shape.
        const spot = spots[Math.floor((((i * 137) % TOTAL) / TOTAL) * spots.length)] ?? [
          w / 2,
          h / 2,
        ];
        [d.tx, d.ty] = spot;
        [d.x, d.y] = i < live.current.done ? spot : orbit(d);
      });
    };

    const draw = (_: number, dt: number) => {
      const { done: n, broken: bad, focus: only } = live.current;
      const paused = motionPaused();
      if (!paused) time += dt;
      const step = dt / 16.7;
      ctx.clearRect(0, 0, w, h);
      dots.forEach((d, i) => {
        const finished = i < n;
        const failed = finished && fails(order[i], bad);
        const [ox, oy] = finished && !failed ? [d.tx, d.ty] : orbit(d);
        if (paused || dt === 0) {
          d.x = ox;
          d.y = oy;
        } else {
          const pull = finished ? 0.03 : 0.02;
          d.vx = (d.vx + (ox - d.x) * pull * step) * Math.pow(0.8, step);
          d.vy = (d.vy + (oy - d.y) * pull * step) * Math.pow(0.8, step);
          d.x += d.vx * step;
          d.y += d.vy * step;
        }
        const speed = Math.hypot(d.vx, d.vy);
        const color = failed ? colors.err : finished ? colors.ok : colors.idle;
        if (finished && speed > 2) {
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = colors.signal;
          ctx.lineWidth = size * 0.4;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.vx * 5, d.y - d.vy * 5);
          ctx.stroke();
        }
        const dimmed = only !== null && order[i].suite !== only;
        ctx.globalAlpha = dimmed ? 0.15 : finished ? 1 : 0.25 + (1 - d.r) * 0.5;
        ctx.fillStyle = color;
        const s = failed ? size * 2 : finished ? size : size * 0.55;
        ctx.fillRect(d.x - s / 2, d.y - s / 2, s, s);
      });
      ctx.globalAlpha = 1;
    };

    theme();
    let stop = () => {};
    let cancelled = false;
    const observer = new ResizeObserver(() => {
      if (box.clientWidth === w && box.clientHeight === h) return;
      layout();
      draw(0, 0);
    });
    document.fonts.ready.then(() => {
      if (cancelled) return;
      observer.observe(box);
      stop = frameLoop(canvas, draw);
    });
    const offTheme = onThemeChange(theme);
    return () => {
      cancelled = true;
      stop();
      observer.disconnect();
      offTheme();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full font-sans" />;
}

export function TestRun() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  const [done, setDone] = useState(0);
  const [active, setActive] = useState(false);
  const [broken, setBroken] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const finished = done === TOTAL;

  const start = useCallback(
    (bug: number | null) => {
      setBroken(bug);
      setDone(reduced ? TOTAL : 0);
      setActive(!reduced);
    },
    [reduced],
  );

  useEffect(() => {
    if (seen) start(null);
  }, [seen, start]);

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      setDone((n) => Math.min(TOTAL, n + 3 + Math.floor(Math.random() * 7)));
    }, 60);
    return () => clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (finished) setActive(false);
  }, [finished]);

  const results = suites.map(() => ({ ran: 0, failed: 0 }));
  for (let i = 0; i < done; i++) {
    results[order[i].suite].ran += 1;
    if (fails(order[i], broken)) results[order[i].suite].failed += 1;
  }
  const failed = results.reduce((n, r) => n + r.failed, 0);

  return (
    <div ref={ref}>
      <TerminalWindow
        className="rounded-none border-0 shadow-none"
        style={{ backgroundColor: '#0b0e10' }}
        tabs={
          <span className="flex h-9 items-center rounded-t-lg bg-[#0b0e10] px-4 text-sm font-semibold">
            vitest
          </span>
        }
      >
        <div className="grid lg:grid-cols-[1fr_1.2fr]">
          <div className="p-4 font-mono text-[0.8125rem] leading-6 sm:p-5 lg:border-r lg:border-white/15">
            <p>
              <span className="text-signal">~/boundlesspay</span>{' '}
              <span className="text-db">(main)</span> $ npx vitest run
            </p>
            <ul className="mt-2">
              {suites.map((suite, i) => {
                const { ran, failed: bad } = results[i];
                const state = bad ? 'fail' : ran === suite.tests ? 'pass' : ran ? 'run' : 'wait';
                return (
                  <li key={suite.name}>
                    <button
                      type="button"
                      aria-disabled={active}
                      aria-label={`${suite.name}: ${ran} of ${suite.tests} run. Put a bug in it`}
                      onClick={() => !active && start(i)}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setFocus(i)}
                      onPointerLeave={() => setFocus(null)}
                      onFocus={(e) => e.target.matches(':focus-visible') && setFocus(i)}
                      onBlur={() => setFocus(null)}
                      className="group grid w-full grid-cols-[1rem_minmax(0,1fr)_3.75rem] items-center gap-x-3 rounded py-1 text-left hover:bg-white/5 aria-disabled:cursor-wait"
                    >
                      {state === 'fail' && <X className="h-4 w-4 text-err" aria-label="Failed" />}
                      {state === 'pass' && (
                        <Check className="h-4 w-4 text-ok" aria-label="Passed" />
                      )}
                      {state === 'run' && (
                        <LoaderCircle
                          className="h-4 w-4 text-signal motion-safe:animate-spin"
                          aria-label="Running"
                        />
                      )}
                      {state === 'wait' && (
                        <span className="text-center text-muted-foreground">-</span>
                      )}
                      <span
                        className={cn(
                          'relative truncate',
                          state === 'wait' && 'text-muted-foreground',
                        )}
                      >
                        {suite.name}
                        <span className="text-muted-foreground">.test.ts</span>
                        {!active && !bad && (
                          <Bug
                            className="ml-2 inline h-3.5 w-3.5 text-err opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                            aria-hidden
                          />
                        )}
                      </span>
                      <span className="text-right tabular-nums text-muted-foreground">
                        {ran}/{suite.tests}
                      </span>
                      <span className="col-start-2 col-end-4 h-0.5 overflow-hidden bg-white/10">
                        <span
                          className={cn('block h-full origin-left', bad ? 'bg-err' : 'bg-ok')}
                          style={{ transform: `scaleX(${ran / suite.tests})` }}
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 min-h-[4.5rem] sm:min-h-[6rem]">
              <p>
                Tests {failed > 0 && <strong className="text-err">{failed} failed, </strong>}
                <strong className="tabular-nums text-ok">{done - failed} passed</strong>
              </p>
              {finished && broken === null && (
                <p className="flex items-center gap-2 text-ok motion-safe:animate-in motion-safe:fade-in">
                  <Rocket className="h-4 w-4" aria-hidden /> Release cleared for production
                </p>
              )}
              {finished && broken !== null && (
                <div className="motion-safe:animate-in motion-safe:fade-in">
                  <p className="text-err">
                    FAIL {suites[broken].name}.test.ts: {suites[broken].bug}
                  </p>
                  <p className="text-signal">Release blocked. No customer ever sees this bug.</p>
                </div>
              )}
            </div>
          </div>
          <div className="relative order-first min-h-[10rem] border-b border-white/15 sm:min-h-[20rem] lg:order-none lg:border-b-0">
            <Galaxy done={done} broken={broken} focus={focus} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 p-4 sm:px-5">
          <p className="max-w-[52ch] text-sm text-muted-foreground">
            Click a suite to put a bug in it. This is a replay: the 500+ is real, the suite names,
            counts and bugs are made up.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              {
                label: broken !== null && finished ? 'Fix it and rerun' : 'Run again',
                icon: Play,
                bug: false,
              },
              { label: 'Break something', icon: Bug, bug: true },
            ].map(({ label, icon: Icon, bug }) => (
              <button
                key={String(bug)}
                type="button"
                aria-disabled={active}
                onClick={() =>
                  !active && start(bug ? Math.floor(Math.random() * suites.length) : null)
                }
                className={cn(
                  'inline-flex h-11 items-center gap-2 rounded-lg border px-4 font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] aria-disabled:cursor-wait aria-disabled:opacity-60',
                  bug
                    ? 'border-white/25 hover:bg-white/10'
                    : 'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </div>
        <p role="status" className="sr-only">
          {finished &&
            (broken !== null
              ? 'Three tests failed. Release blocked.'
              : 'All 500 tests passed. Release cleared.')}
        </p>
      </TerminalWindow>
    </div>
  );
}
