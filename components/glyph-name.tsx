'use client';

import { useEffect, useRef } from 'react';
import {
  fillLetter,
  fitCanvas,
  frameLoop,
  motionPaused,
  onThemeChange,
  prefersReducedMotion,
  themeColor,
} from '@/lib/canvas';
import { outlineFont } from '@/lib/name-outlines';
import { cn } from '@/lib/utils';

const GLYPHS = '01{}<>/;=+$#&*[]()'.split('');
const PAD = 60;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hx: number;
  hy: number;
  glyph: number;
  tone: number;
  delay: number;
};

/**
 * The name, built from code characters that fly in and lock together.
 * The real heading stays underneath for search engines, screen readers and reduced motion.
 */
export function GlyphName({ lines, className }: { lines: [string, string]; className?: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const h1 = heading.current!;
    const canvas = ref.current!;
    let ctx: CanvasRenderingContext2D;
    let particles: Particle[] = [];
    let sheet: HTMLCanvasElement | null = null;
    let tile = 0;
    let cell = 7;
    let w = 0;
    let h = 0;
    let born = 0;
    let cancelled = false;
    let builtWidth = 0;
    let dirty = true;
    let nextFlip = 0;
    const pointer = { x: -9999, y: -9999 };

    const paint = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = cell * 1.45;
      const tones = ['foreground', 'signal', 'db', 'ok'].map((t) => themeColor(h1, t));
      if (!document.documentElement.classList.contains('dark')) tones[1] = tones[0];
      tile = Math.ceil(size * dpr) + 2;
      // One sheet for every character and colour, so the GPU never switches images mid-frame.
      const next = document.createElement('canvas');
      next.width = tile * GLYPHS.length;
      next.height = tile * tones.length;
      const c = next.getContext('2d')!;
      c.font = `700 ${size * dpr}px ${getComputedStyle(h1).getPropertyValue('--font-spline-mono') || 'monospace'}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      tones.forEach((color, row) => {
        c.fillStyle = color;
        GLYPHS.forEach((glyph, col) => c.fillText(glyph, (col + 0.5) * tile, (row + 0.5) * tile));
      });
      sheet = next;
    };

    const build = () => {
      const box = h1.getBoundingClientRect();
      builtWidth = box.width;
      w = box.width + PAD * 2;
      h = box.height + PAD * 2;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx = fitCanvas(canvas, w, h);

      const style = getComputedStyle(h1);
      const fontSize = parseFloat(style.fontSize);
      cell = Math.max(3.6, fontSize / 27);

      const probe = document.createElement('canvas');
      probe.width = Math.ceil(w);
      probe.height = Math.ceil(h);
      const p = probe.getContext('2d', { willReadFrequently: true })!;
      const ascent = (outlineFont.ascent / outlineFont.unitsPerEm) * fontSize;
      const descent = (outlineFont.descent / outlineFont.unitsPerEm) * fontSize;
      const splits: number[] = [];
      h1.querySelectorAll<HTMLElement>('[data-line]').forEach((span) => {
        const r = span.getBoundingClientRect();
        const baseline = r.top - box.top + PAD + (r.height - ascent - descent) / 2 + ascent;
        // Take each letter's place from the page itself, so the characters always sit on the heading.
        const text = span.firstChild!;
        const range = document.createRange();
        Array.from(span.textContent ?? '').forEach((letter, i) => {
          range.setStart(text, i);
          range.setEnd(text, i + 1);
          fillLetter(
            p,
            letter,
            range.getBoundingClientRect().left - box.left + PAD,
            baseline,
            fontSize,
          );
        });
        splits.push(r.bottom - box.top + PAD);
      });

      const pixels = p.getImageData(0, 0, probe.width, probe.height).data;
      const next: Particle[] = [];
      for (let y = cell / 2; y < h; y += cell) {
        for (let x = cell / 2; x < w; x += cell) {
          if (pixels[(Math.floor(y) * probe.width + Math.floor(x)) * 4 + 3] < 128) continue;
          const angle = Math.random() * Math.PI * 2;
          const far = 300 + Math.random() * 900;
          const roll = Math.random();
          next.push({
            x: w / 2 + Math.cos(angle) * far,
            y: h / 2 + Math.sin(angle) * far,
            vx: 0,
            vy: 0,
            hx: x,
            hy: y,
            glyph: Math.floor(Math.random() * GLYPHS.length),
            tone: roll < 0.04 ? 2 : roll < 0.08 ? 3 : y < splits[0] ? 0 : 1,
            delay: (x / w) * 500 + Math.random() * 350,
          });
        }
      }
      particles = next;
      paint();
      born = performance.now();
      dirty = true;
      h1.dataset.glyphs = 'on';
    };

    const draw = (now: number, dt: number) => {
      const paused = motionPaused();
      const step = dt / 16.7;
      const size = cell * 1.45;
      let moving = false;
      // Once assembled, a few characters change a few times a second. Nothing else needs drawing.
      const flipping = !paused && now > nextFlip;
      if (flipping) nextFlip = now + 180;
      for (const p of particles) {
        if (paused) {
          p.x = p.hx;
          p.y = p.hy;
          p.vx = p.vy = 0;
        } else if (now - born > p.delay) {
          p.vx += (p.hx - p.x) * 0.022 * step;
          p.vy += (p.hy - p.y) * 0.022 * step;
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 8100 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const push = ((90 - d) / 90) * 2.6 * step;
            p.vx += (dx / d) * push;
            p.vy += (dy / d) * push;
          }
          const drag = Math.pow(0.8, step);
          p.vx *= drag;
          p.vy *= drag;
          p.x += p.vx * step;
          p.y += p.vy * step;
          if (flipping && Math.random() < 0.02) p.glyph = Math.floor(Math.random() * GLYPHS.length);
          if (Math.abs(p.vx) + Math.abs(p.vy) > 0.04) moving = true;
        } else {
          moving = true;
        }
      }
      if (!moving && !flipping && !dirty) return;
      dirty = moving;
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        // Shrink towards the canvas edge, so characters arrive from nothing.
        const edge = Math.min(p.x, p.y, w - p.x, h - p.y) / (PAD * 0.8);
        if (edge <= 0) continue;
        const s = size * Math.min(1, edge);
        ctx.drawImage(
          sheet!,
          p.glyph * tile,
          p.tone * tile,
          tile,
          tile,
          p.x - s / 2,
          p.y - s / 2,
          s,
          s,
        );
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };

    // A finger lifts without moving away, so forget it or the letters stay parted.
    const onRelease = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') pointer.x = pointer.y = -9999;
    };

    let stop = () => {};
    const resize = new ResizeObserver(() => {
      if (builtWidth && Math.abs(h1.getBoundingClientRect().width - builtWidth) > 1) build();
    });
    document.fonts.ready.then(() => {
      if (cancelled) return;
      build();
      resize.observe(h1);
      stop = frameLoop(canvas, draw);
    });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onRelease);
    window.addEventListener('pointercancel', onRelease);
    const offTheme = onThemeChange(() => {
      if (sheet) paint();
      dirty = true;
    });

    return () => {
      cancelled = true;
      stop();
      resize.disconnect();
      offTheme();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      delete h1.dataset.glyphs;
    };
  }, []);

  return (
    <div className="relative">
      <h1 ref={heading} className={cn('glyph-name', className)}>
        <span data-line className="block w-fit">
          {lines[0]}
        </span>{' '}
        <span data-line className="block w-fit dark:text-signal">
          {lines[1]}
        </span>
      </h1>
      <span
        aria-hidden
        className="glyph-caret absolute left-0 top-[0.12em] h-[0.74em] w-[0.42em] bg-signal text-[clamp(3.1rem,min(17vw,21svh),12.5rem)]"
      />
      <canvas
        ref={ref}
        aria-hidden
        className="pointer-events-none absolute"
        style={{ left: -PAD, top: -PAD }}
      />
    </div>
  );
}
