import { outlineFont, outlines } from '@/lib/name-outlines';

/** Resolves a theme token such as "signal" to a colour a canvas can use. */
export const themeColor = (el: Element, token: string) =>
  `hsl(${getComputedStyle(el).getPropertyValue(`--${token}`).trim()})`;

export const motionPaused = () => document.documentElement.dataset.motion === 'paused';

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Sizes the backing store for the screen and returns a context in CSS pixels. */
export function fitCanvas(canvas: HTMLCanvasElement, width: number, height: number, maxDpr = 2) {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/** Runs draw on each frame while the element is on screen and the tab is visible. */
export function frameLoop(el: Element, draw: (now: number, dt: number) => void, fps = 60) {
  let raf = 0;
  let last = 0;
  let visible = false;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < 1000 / fps - 2) return;
    const dt = Math.min(50, now - last);
    last = now;
    draw(now, dt);
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(tick);
  });
  observer.observe(el);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(raf);
  };
}

/** Calls back when the theme class on <html> changes. */
export function onThemeChange(fn: () => void) {
  const observer = new MutationObserver(fn);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

/** Fills one letter of the display font from its stored outline, so every browser draws the same shape. */
export function fillLetter(
  ctx: CanvasRenderingContext2D,
  letter: string,
  x: number,
  baseline: number,
  fontSize: number,
) {
  const scale = fontSize / outlineFont.unitsPerEm;
  ctx.save();
  ctx.translate(x, baseline);
  ctx.scale(scale, -scale);
  ctx.fill(new Path2D(outlines[letter].path));
  ctx.restore();
}
