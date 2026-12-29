'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { TechIcon } from '@/components/tech-icon';
import { stackLayers, type Tech } from '@/lib/site';
import { cn } from '@/lib/utils';

const all = stackLayers.flatMap((layer) => layer.items);

// The things worth filtering by, and where each one is on this page.
const builds: Record<string, string> = {
  VeiraPay: '#veirapay',
  BoundlessPay: '#experience',
  CXUREPAY: '#more',
  AgriSOS: '#more',
  'ZeroFlow Lite': '#more',
  ScribeWise: '#more',
};

/** Works both ways: a tool shows where it was used, a project lights up everything it was built with. */
export function StackExplorer() {
  const reduced = useReducedMotion();
  const [tech, setTech] = useState<Tech>(all.find((t) => t.name === 'NestJS')!);
  const [build, setBuild] = useState<string | null>(null);
  const uses = (t: Tech) => !build || t.usedIn.includes(build);
  const used = all.filter((t) => build && t.usedIn.includes(build));

  return (
    <div>
      <div className="shell flex items-center gap-2 overflow-x-auto border-b py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <h3 className="mr-2 shrink-0 font-bold">Light up a project</h3>
        {Object.keys(builds).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={build === name}
            onClick={() => setBuild(build === name ? null : name)}
            className={cn(
              'h-11 shrink-0 rounded-lg border px-3.5 font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97]',
              build === name
                ? 'border-primary bg-primary text-primary-foreground'
                : 'hover:bg-accent',
            )}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="lg:border-r">
          {stackLayers.map((layer) => (
            <div
              key={layer.name}
              className="shell grid gap-3 border-b py-5 last:border-b-0 sm:grid-cols-[6.5rem_1fr]"
            >
              <h3 className="font-bold sm:pt-2.5">{layer.name}</h3>
              <ul className="flex flex-wrap gap-2">
                {layer.items.map((item) => {
                  const on = !build && item.name === tech.name;
                  const lit = build && uses(item);
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        aria-pressed={on || Boolean(lit)}
                        onClick={() => {
                          setTech(item);
                          setBuild(null);
                        }}
                        onPointerEnter={(e) => e.pointerType === 'mouse' && !build && setTech(item)}
                        className={cn(
                          'relative inline-flex h-11 items-center gap-2.5 rounded-lg border bg-panel px-3.5 text-[0.9375rem] font-semibold transition-[transform,opacity,border-color] duration-200 hover:-translate-y-0.5',
                          lit && 'border-primary',
                          build && !lit && 'opacity-40',
                        )}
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
                        <TechIcon name={item.icon} width={20} height={20} />
                        {item.name}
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
          className="sticky top-16 z-10 order-first bg-primary text-primary-foreground lg:static lg:order-none"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={build ?? tech.name}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="flex min-h-[6.5rem] flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-8 lg:sticky lg:top-16 lg:block lg:px-6 lg:py-8"
            >
              {build ? (
                <>
                  <p className="font-display text-xl font-extrabold lg:text-2xl">{build}</p>
                  <p className="lg:mt-2 lg:text-lg">Built with {used.length} of these tools.</p>
                  <ul className="flex flex-wrap gap-3 lg:mt-5">
                    {used.map((t) => (
                      <li key={t.name} title={t.name}>
                        <TechIcon name={t.icon} width={28} height={28} fill="currentColor" />
                        <span className="sr-only">{t.name}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={builds[build]}
                    className="hidden min-h-[2.75rem] items-center gap-1.5 font-semibold underline underline-offset-4 lg:mt-4 lg:inline-flex"
                  >
                    See the project
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </>
              ) : (
                <>
                  <TechIcon
                    name={tech.icon}
                    fill="currentColor"
                    className="h-9 w-9 lg:h-14 lg:w-14"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xl font-extrabold lg:mt-4 lg:text-2xl">
                      {tech.name}
                    </p>
                    <p className="leading-snug lg:mt-2 lg:text-lg">
                      {tech.usedIn.length
                        ? `Used in ${tech.usedIn.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`
                        : 'In my toolkit. Ask me about it.'}
                    </p>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
