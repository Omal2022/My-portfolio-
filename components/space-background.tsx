'use client';

import { useEffect, useRef } from 'react';
import {
  fitCanvas,
  frameLoop,
  motionPaused,
  onThemeChange,
  prefersReducedMotion,
  themeColor,
} from '@/lib/canvas';
import { techIcons, type TechIconName } from '@/lib/tech-icons';

// The solar system: data closest to the core, then services, then what ships them.
const ORBITS: { rx: number; speed: number; icons: TechIconName[] }[] = [
  { rx: 0.16, speed: 0.00005, icons: ['postgresql', 'redis', 'mongodb'] },
  { rx: 0.28, speed: -0.000032, icons: ['nestjs', 'nodedotjs', 'typescript', 'express'] },
  { rx: 0.42, speed: 0.00002, icons: ['docker', 'github', 'adonisjs', 'react', 'whatsapp'] },
];
const TILT = -0.32;
const SQUASH = 0.42;

export function SpaceBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const root = document.documentElement;
    const still = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let ctx: CanvasRenderingContext2D;
    let colors = { star: '', wire: '', signal: '', ok: '' };
    let stars: { x: number; y: number; z: number; phase: number }[] = [];
    let time = 40000;
    let comet = { start: -1, x: 0, y: 0 };
    const paths = new Map(
      ORBITS.flatMap((o) => o.icons).map((name) => [name, new Path2D(techIcons[name].path)]),
    );

    const theme = () => {
      colors = {
        star: themeColor(root, 'foreground'),
        wire: themeColor(root, 'db'),
        signal: themeColor(root, 'signal'),
        ok: themeColor(root, 'ok'),
      };
    };

    const place = (orbit: (typeof ORBITS)[number], angle: number, cx: number, cy: number) => {
      const rx = orbit.rx * Math.max(w, 700);
      const x = Math.cos(angle) * rx;
      const y = Math.sin(angle) * rx * SQUASH;
      return {
        x: cx + x * Math.cos(TILT) - y * Math.sin(TILT),
        y: cy + x * Math.sin(TILT) + y * Math.cos(TILT),
        depth: (Math.sin(angle) + 1) / 2,
      };
    };

    const draw = (now: number, dt: number) => {
      if (motionPaused() && now) return;
      time += dt;
      const scroll = window.scrollY;
      // The system belongs to the hero. Only stars stay behind the reading.
      const strength = Math.max(0, 1 - scroll / (h * 0.75)) * (w < 768 ? 0.4 : 1);
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = colors.star;
      for (const s of stars) {
        const y = (((s.y * h - scroll * s.z * 0.22) % h) + h) % h;
        ctx.globalAlpha = (0.2 + s.z * 0.6) * (0.65 + 0.35 * Math.sin(time * 0.0012 + s.phase));
        const size = s.z * 1.9;
        ctx.fillRect(s.x * w, y, size, size);
      }

      const cx = w * 0.82;
      const cy = h * 0.46 - scroll * 0.3;
      if (strength > 0) {
        ORBITS.forEach((orbit, i) => {
          const rx = orbit.rx * Math.max(w, 700);
          ctx.globalAlpha = 0.22 * strength;
          ctx.strokeStyle = colors.wire;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, rx * SQUASH, TILT, 0, Math.PI * 2);
          ctx.stroke();

          // A request running the orbit, with a fading tail. On a phone it would cross the text.
          for (let t = 0; t < 14 && w >= 768; t++) {
            const dir = Math.sign(orbit.speed);
            const p = place(orbit, time * 0.0005 * dir + i * 2 - t * 0.022 * dir, cx, cy);
            ctx.globalAlpha = (1 - t / 14) * 0.85 * strength;
            ctx.fillStyle = i === 1 ? colors.ok : colors.signal;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.6 * (1 - t / 18), 0, Math.PI * 2);
            ctx.fill();
          }

          orbit.icons.forEach((name, n) => {
            const angle = time * orbit.speed + (n / orbit.icons.length) * Math.PI * 2;
            const p = place(orbit, angle, cx, cy);
            const size = 18 + p.depth * 18;
            if (w < 768) return; // no room beside the text on a phone
            ctx.save();
            ctx.translate(p.x - size / 2, p.y - size / 2);
            ctx.scale(size / 24, size / 24);
            ctx.globalAlpha = (0.2 + p.depth * 0.4) * strength;
            ctx.fillStyle = colors.star;
            ctx.fill(paths.get(name)!);
            ctx.restore();
          });
        });
      }

      if (!still) {
        if (comet.start < 0 || time - comet.start > 9000) {
          comet = { start: time, x: Math.random() * w * 0.7, y: Math.random() * h * 0.4 };
        }
        const age = (time - comet.start) / 900;
        if (age < 1) {
          const x = comet.x + age * w * 0.35;
          const y = comet.y + age * h * 0.22;
          const tail = ctx.createLinearGradient(x, y, x - 130, y - 130 * ((h * 0.22) / (w * 0.35)));
          tail.addColorStop(0, colors.star);
          tail.addColorStop(1, 'transparent');
          ctx.globalAlpha = Math.sin(age * Math.PI) * 0.8;
          ctx.strokeStyle = tail;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 130, y - 130 * ((h * 0.22) / (w * 0.35)));
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      // Phones fire this whenever the browser bar slides, so only react to a real change.
      const box = canvas.parentElement!;
      if (w === box.clientWidth && h === box.clientHeight) return;
      w = box.clientWidth;
      h = box.clientHeight;
      ctx = fitCanvas(canvas, w, h, 1.25);
      stars = Array.from({ length: Math.min(320, Math.round((w * h) / 4200)) }, () => ({
        x: Math.random(),
        y: Math.random(),
        z: 0.25 + Math.random() ** 2 * 0.75,
        phase: Math.random() * 6.28,
      }));
      draw(0, 0);
    };

    theme();
    resize();
    canvas.style.opacity = '1';
    window.addEventListener('resize', resize);
    const offTheme = onThemeChange(() => {
      theme();
      draw(0, 0);
    });
    const stop = still ? () => {} : frameLoop(canvas, draw, 30);
    return () => {
      window.removeEventListener('resize', resize);
      offTheme();
      stop();
    };
  }, []);

  return (
    <div
      aria-hidden
      className="space pointer-events-none fixed inset-x-0 top-0 z-[-1] h-screen [height:100lvh]"
    >
      <canvas
        ref={ref}
        className="h-full w-full opacity-0 transition-opacity duration-1000 motion-reduce:transition-none"
      />
    </div>
  );
}
