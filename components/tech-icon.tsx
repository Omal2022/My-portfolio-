import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';
import { techIcons, type TechIconName } from '@/lib/tech-icons';

// Marks that are officially black take the text colour, so they survive dark mode.
const BLACK = ['#000000', '#0A0A0A', '#181717'];

export function TechIcon({ name, className, ...props }: { name: TechIconName } & SVGProps<SVGSVGElement>) {
  const { hex, path } = techIcons[name];
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      fill={BLACK.includes(hex) ? 'currentColor' : hex}
      className={cn('dark:brightness-150', className)}
      {...props}
    >
      <path d={path} />
    </svg>
  );
}
