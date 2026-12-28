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
                          transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 38 }}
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

      <div aria-live="polite" className="self-start rounded-xl bg-primary p-6 text-primary-foreground lg:sticky lg:top-24">
        <motion.div
          key={selected.name}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="min-h-[13rem]"
        >
          <TechIcon name={selected.icon} width={48} height={48} fill="currentColor" />
          <p className="mt-4 font-display text-2xl font-extrabold">{selected.name}</p>
          <p className="mt-2 text-lg">
            {selected.usedIn.length ? `Used in ${listing(selected.usedIn)}.` : 'In my toolkit. Ask me about it.'}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
