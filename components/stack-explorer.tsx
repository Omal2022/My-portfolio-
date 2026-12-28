'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TechIcon } from '@/components/tech-icon';
import { stackLayers, type Tech } from '@/lib/site';

const listing = (names: string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];

export function StackExplorer() {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<Tech>(stackLayers[2].items[0]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_19rem] lg:gap-12">
      <div className="space-y-8">
        {stackLayers.map((layer) => (
          <div key={layer.name} className="grid gap-3 sm:grid-cols-[8rem_1fr]">
            <h3 className="pt-3 text-lg font-bold">{layer.name}</h3>
            <ul className="flex flex-wrap gap-2.5">
              {layer.items.map((tech) => {
                const on = tech.name === selected.name;
                return (
                  <li key={tech.name}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSelected(tech)}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setSelected(tech)}
                      className="relative inline-flex h-12 items-center gap-2.5 rounded-lg border bg-panel px-3.5 font-semibold transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      {on && (
                        <motion.span
                          layoutId="stack-ring"
                          className="absolute -inset-px rounded-lg border-2 border-primary"
                          transition={
                            reduced
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 500, damping: 38 }
                          }
                        />
                      )}
                      <TechIcon name={tech.icon} width={20} height={20} />
                      {tech.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div
        aria-live="polite"
        className="sticky top-20 z-10 order-first self-start rounded-xl bg-primary p-4 text-primary-foreground lg:top-24 lg:order-none lg:p-6"
      >
        <motion.div
          key={selected.name}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="grid min-h-[4.75rem] grid-cols-[auto_1fr] items-center gap-x-4 lg:block lg:min-h-[13rem]"
        >
          <TechIcon
            name={selected.icon}
            width={48}
            height={48}
            fill="currentColor"
            className="h-9 w-9 lg:h-12 lg:w-12"
          />
          <div>
            <p className="font-display text-xl font-extrabold lg:mt-4 lg:text-2xl">
              {selected.name}
            </p>
            <p className="leading-snug lg:mt-2 lg:text-lg">
              {selected.usedIn.length
                ? `Used in ${listing(selected.usedIn)}.`
                : 'In my toolkit. Ask me about it.'}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
