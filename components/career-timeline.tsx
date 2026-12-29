import { timeline } from '@/lib/site';
import { cn } from '@/lib/utils';

const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const index = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  return y * 12 + m - 1;
};
const say = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  return `${names[m - 1]} ${y}`;
};

const START = Math.min(...timeline.map((item) => index(item.from)));

/** Work and shipped projects on one time axis. The end moves with each build. */
export function CareerTimeline() {
  const today = new Date();
  const end = today.getFullYear() * 12 + today.getMonth();
  const months = end - START + 1;
  const pct = (n: number) => `${(n / months) * 100}%`;
  const ticks = Array.from({ length: months }, (_, i) => START + i).filter(
    (m) => m % 6 === 1 || m === START,
  );

  return (
    <div className="relative">
      <div
        aria-hidden
        className="shell grid gap-x-8 border-b py-2 font-mono text-xs text-muted-foreground md:grid-cols-[17rem_1fr]"
      >
        <span className="hidden md:block" />
        <div className="relative h-4">
          {ticks.map((m, i) => (
            <span
              key={m}
              className={cn('absolute whitespace-nowrap', i % 2 === 1 && 'hidden sm:inline')}
              style={{ left: pct(m - START) }}
            >
              {names[m % 12]}
              {(m % 12 === 1 || m === START) && ` ${Math.floor(m / 12)}`}
            </span>
          ))}
        </div>
      </div>
      <ul>
        {timeline.map((item) => {
          const from = index(item.from);
          const to = item.to ? index(item.to) : end;
          const span =
            item.to === item.from
              ? say(item.from)
              : `${say(item.from)} to ${item.to ? say(item.to) : 'now'}`;
          return (
            <li key={item.name} className="border-b last:border-b-0">
              <a
                href={item.href}
                className="shell grid items-center gap-x-8 gap-y-2 py-3 transition-colors duration-150 hover:bg-accent md:grid-cols-[17rem_1fr]"
              >
                <span className="flex items-baseline justify-between gap-3 md:block">
                  <span className="font-bold">{item.name}</span>
                  <span className="text-right text-sm text-muted-foreground md:block md:text-left">
                    {item.what}
                  </span>
                </span>
                <span className="relative block h-6">
                  <span
                    className={cn(
                      'grow-x absolute inset-y-1.5 rounded-sm',
                      item.kind === 'project' ? 'bg-db' : item.to ? 'bg-signal' : 'bg-ok',
                    )}
                    style={{ left: pct(from - START), width: pct(to - from + 1) }}
                  />
                  <span
                    className="absolute top-0 hidden whitespace-nowrap font-mono text-xs leading-6 text-muted-foreground lg:block"
                    style={
                      // Beside the bar where there is room, otherwise before it.
                      to - START < months * 0.75
                        ? { left: `calc(${pct(to - START + 1)} + 0.6rem)` }
                        : { right: `calc(${pct(end - from + 1)} + 0.6rem)` }
                    }
                  >
                    {span}
                  </span>
                  <span className="sr-only lg:hidden">{span}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
