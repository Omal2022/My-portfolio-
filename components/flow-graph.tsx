'use client';

import { useEffect, useMemo } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { TechIcon } from '@/components/tech-icon';
import type { TechIconName } from '@/lib/tech-icons';
import { cn } from '@/lib/utils';

export type Tone = 'signal' | 'ok' | 'err' | 'cache' | 'db';

export const toneText: Record<Tone, string> = {
  signal: 'text-signal',
  ok: 'text-ok',
  err: 'text-err',
  cache: 'text-cache',
  db: 'text-db',
};

type Point = readonly [number, number];

export type GraphNode = {
  id: string;
  label: string;
  tech?: TechIconName;
  icon?: LucideIcon;
  wide: Point;
  tall: Point;
};

export type Hop = { id: number; from: string; to: string; tone: Tone; burst?: number };

type Axis = 'x' | 'y';

function curve(a: Point, b: Point, axis: Axis): [Point, Point, Point, Point] {
  if (axis === 'x') {
    const mid = (a[0] + b[0]) / 2;
    return [a, [mid, a[1]], [mid, b[1]], b];
  }
  const mid = (a[1] + b[1]) / 2;
  return [a, [a[0], mid], [b[0], mid], b];
}

function pointAt(c: ReturnType<typeof curve>, t: number, i: 0 | 1) {
  const u = 1 - t;
  return u ** 3 * c[0][i] + 3 * u * u * t * c[1][i] + 3 * u * t * t * c[2][i] + t ** 3 * c[3][i];
}

const toPath = (c: ReturnType<typeof curve>) => `M${c[0]} C${c[1]} ${c[2]} ${c[3]}`;

function Packet({
  from,
  to,
  axis,
  tone,
  delay,
  seconds,
}: {
  from: Point;
  to: Point;
  axis: Axis;
  tone: Tone;
  delay: number;
  seconds: number;
}) {
  const t = useMotionValue(0);
  const c = useMemo(() => curve(from, to, axis), [from, to, axis]);

  useEffect(() => {
    const controls = animate(t, 1, { duration: seconds, delay, ease: [0.4, 0, 0.2, 1] });
    return () => controls.stop();
  }, [t, seconds, delay]);

  return (
    <g className={toneText[tone]} fill="currentColor">
      <PacketDot c={c} t={t} lag={0.16} r={3} opacity={0.3} />
      <PacketDot c={c} t={t} lag={0.08} r={5} opacity={0.55} />
      <PacketDot c={c} t={t} lag={0} r={7} opacity={1} />
    </g>
  );
}

function PacketDot({
  c,
  t,
  lag,
  r,
  opacity,
}: {
  c: ReturnType<typeof curve>;
  t: ReturnType<typeof useMotionValue<number>>;
  lag: number;
  r: number;
  opacity: number;
}) {
  const cx = useTransform(t, (v) => pointAt(c, Math.max(0, v - lag), 0));
  const cy = useTransform(t, (v) => pointAt(c, Math.max(0, v - lag), 1));
  return <motion.circle cx={cx} cy={cy} r={r} opacity={opacity} />;
}

const NODE_W = 128;
const NODE_H = 68;

function Drawing({
  layout,
  size,
  nodes,
  edges,
  hop,
  active,
  activeTone,
  directed,
  seconds,
  down,
  onNode,
  className,
}: FlowGraphProps & { layout: 'wide' | 'tall'; size: Point; className: string }) {
  const axis: Axis = layout === 'wide' ? 'x' : 'y';
  const at = (id: string) => nodes.find((n) => n.id === id)![layout];

  return (
    <svg
      viewBox={`0 0 ${size[0]} ${size[1]}`}
      className={cn('h-auto w-full', className)}
      aria-hidden
    >
      {edges.map(([a, b]) => {
        const c = curve(at(a), at(b), axis);
        const live = hop && ((hop.from === a && hop.to === b) || (hop.from === b && hop.to === a));
        // Rounded, because Node and browsers disagree on the last digit of atan2.
        const angle = Math.round(
          (Math.atan2(
            pointAt(c, 0.55, 1) - pointAt(c, 0.45, 1),
            pointAt(c, 0.55, 0) - pointAt(c, 0.45, 0),
          ) *
            180) /
            Math.PI,
        );
        return (
          <g key={`${a}-${b}`} className={cn(live ? toneText[hop.tone] : 'text-wire')}>
            <path
              d={toPath(c)}
              fill="none"
              stroke="currentColor"
              strokeWidth={live ? 2.5 : 1.5}
              className="transition-[stroke-width] duration-200"
            />
            {directed && (
              <path
                d="M-5 -5 L5 0 L-5 5 Z"
                fill="currentColor"
                transform={`translate(${pointAt(c, 0.5, 0)} ${pointAt(c, 0.5, 1)}) rotate(${angle})`}
              />
            )}
          </g>
        );
      })}

      {hop &&
        seconds > 0 &&
        Array.from({ length: hop.burst ?? 1 }, (_, i) => (
          <Packet
            key={`${hop.id}-${i}`}
            from={at(hop.from)}
            to={at(hop.to)}
            axis={axis}
            tone={hop.tone}
            delay={i * 0.05}
            seconds={seconds}
          />
        ))}

      {nodes.map((node) => {
        const [x, y] = node[layout];
        const on = active === node.id;
        const Icon = node.icon;
        const dead = down?.includes(node.id);
        return (
          <g
            key={node.id}
            transform={`translate(${x - NODE_W / 2} ${y - NODE_H / 2})`}
            onClick={onNode && (() => onNode(node.id))}
          >
            {on && (
              <motion.rect
                key={`pulse-${hop?.id ?? 'rest'}`}
                width={NODE_W}
                height={NODE_H}
                rx={12}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className={toneText[activeTone]}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                initial={{ opacity: 0.8, scale: 1 }}
                animate={{ opacity: 0, scale: 1.16 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            )}
            <g className={dead ? 'text-err' : on ? toneText[activeTone] : 'text-wire'}>
              <rect
                width={NODE_W}
                height={NODE_H}
                rx={12}
                strokeWidth={on ? 2.5 : 1.5}
                stroke="currentColor"
                strokeDasharray={dead ? '6 5' : undefined}
                className="fill-panel transition-[stroke] duration-200"
              />
            </g>
            {dead && (
              <g className="text-err" transform={`translate(${NODE_W - 4} 4)`}>
                <circle r={11} className="fill-panel" stroke="currentColor" strokeWidth={2} />
                <path d="M-4 -4 L4 4 M4 -4 L-4 4" stroke="currentColor" strokeWidth={2} />
              </g>
            )}
            <g
              className={cn(
                'text-foreground transition-opacity duration-200',
                dead && 'opacity-50',
              )}
            >
              {node.tech && (
                <TechIcon name={node.tech} x={NODE_W / 2 - 12} y={11} width={24} height={24} />
              )}
              {Icon && <Icon x={NODE_W / 2 - 12} y={11} width={24} height={24} />}
              <text
                x={NODE_W / 2}
                y={54}
                textAnchor="middle"
                className="fill-foreground text-[14px] font-semibold"
              >
                {node.label}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

type FlowGraphProps = {
  nodes: GraphNode[];
  edges: [string, string][];
  hop: Hop | null;
  active: string | null;
  activeTone: Tone;
  directed?: boolean;
  /** Seconds a packet takes to cross an edge. 0 draws no packets. */
  seconds: number;
  /** Services that are switched off. */
  down?: string[];
  onNode?: (id: string) => void;
};

export function FlowGraph({
  wideSize,
  tallSize,
  ...props
}: FlowGraphProps & { wideSize: Point; tallSize: Point }) {
  return (
    <>
      <Drawing {...props} layout="wide" size={wideSize} className="hidden sm:block" />
      <Drawing {...props} layout="tall" size={tallSize} className="sm:hidden" />
    </>
  );
}
