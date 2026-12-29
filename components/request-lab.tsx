'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import {
  Banknote,
  CreditCard,
  Gauge,
  Globe,
  MessageSquare,
  Repeat,
  Power,
  ShieldX,
  Siren,
  Smartphone,
  Unplug,
  Webhook,
  type LucideIcon,
} from 'lucide-react';
import { FlowGraph, toneText, type GraphNode, type Hop, type Tone } from '@/components/flow-graph';
import { TerminalWindow } from '@/components/terminal-window';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

type SystemId = 'veirapay' | 'agrisos';

const systems: Record<SystemId, { nodes: GraphNode[]; edges: [string, string][] }> = {
  veirapay: {
    nodes: [
      { id: 'chat', label: 'WhatsApp', tech: 'whatsapp', wide: [75, 50], tall: [78, 42] },
      { id: 'pay', label: 'Anchor', icon: CreditCard, wide: [75, 200], tall: [262, 42] },
      { id: 'api', label: 'NestJS API', tech: 'nestjs', wide: [235, 125], tall: [170, 160] },
      { id: 'cache', label: 'Redis', tech: 'redis', wide: [395, 50], tall: [78, 278] },
      { id: 'db', label: 'PostgreSQL', tech: 'postgresql', wide: [395, 200], tall: [262, 278] },
    ],
    edges: [
      ['chat', 'api'],
      ['pay', 'api'],
      ['api', 'cache'],
      ['api', 'db'],
    ],
  },
  agrisos: {
    nodes: [
      { id: 'phone', label: 'Basic phone', icon: Smartphone, wide: [75, 50], tall: [78, 42] },
      { id: 'web', label: 'Web form', icon: Globe, wide: [75, 200], tall: [262, 42] },
      { id: 'api', label: 'Express API', tech: 'express', wide: [235, 125], tall: [170, 160] },
      { id: 'sms', label: 'Twilio', icon: MessageSquare, wide: [395, 50], tall: [78, 278] },
      { id: 'db', label: 'MongoDB', tech: 'mongodb', wide: [395, 200], tall: [262, 278] },
    ],
    edges: [
      ['phone', 'api'],
      ['web', 'api'],
      ['api', 'sms'],
      ['api', 'db'],
      ['sms', 'phone'],
    ],
  },
};

type Shell = 'powershell' | 'bash' | 'cmd';
type Step = {
  from: string;
  to: string;
  tone: Tone;
  tag?: string;
  log?: string;
  burst?: number;
  rows?: number;
};
type ScenarioId = 'fund' | 'retry' | 'webhook' | 'forge' | 'payout' | 'flood' | 'alert' | 'report';
type Scenario = {
  system: SystemId;
  label: string;
  icon: LucideIcon;
  command: (deal: number, shell: Shell) => string;
  /** What happens when everything is up. */
  steps: (deal: number) => Step[];
  /** What happens instead when some services are down. Undefined means nothing changes. */
  broken?: (deal: number, down: string[]) => Step[] | undefined;
};

const scenarios: Record<ScenarioId, Scenario> = {
  fund: {
    system: 'veirapay',
    label: 'Fund a deal',
    icon: Banknote,
    command: (d) => `curl -X POST /deals/${d}/fund -H "Idempotency-Key: deal-${d}"`,
    broken: (d, down) => {
      const ask: Step = {
        from: 'chat',
        to: 'api',
        tone: 'signal',
        tag: 'Deals',
        log: `POST /deals/${d}/fund`,
      };
      const cache: Step[] = down.includes('cache')
        ? [
            {
              from: 'api',
              to: 'cache',
              tone: 'err',
              tag: 'Redis',
              log: 'no answer, so let the database check for repeats',
            },
          ]
        : [
            {
              from: 'api',
              to: 'cache',
              tone: 'cache',
              tag: 'Redis',
              log: `SET deal-${d} NX: OK, first time seen`,
            },
            { from: 'cache', to: 'api', tone: 'cache' },
          ];
      if (down.includes('db')) {
        return [
          ask,
          ...cache,
          {
            from: 'api',
            to: 'db',
            tone: 'err',
            tag: 'Postgres',
            log: 'connection refused, nothing was written',
          },
          ...(down.includes('cache')
            ? []
            : [
                {
                  from: 'api',
                  to: 'cache',
                  tone: 'cache',
                  tag: 'Redis',
                  log: `DEL deal-${d}, so a retry can go through`,
                } as Step,
              ]),
          {
            from: 'api',
            to: 'chat',
            tone: 'err',
            tag: '503',
            log: 'Try again shortly. The deal is not marked as paid',
          },
        ];
      }
      return [
        ask,
        ...cache,
        {
          from: 'api',
          to: 'db',
          tone: 'db',
          tag: 'Postgres',
          log: 'unique key is new; debit provider; credit escrow; COMMIT',
          rows: 2,
        },
        { from: 'db', to: 'api', tone: 'db' },
        {
          from: 'api',
          to: 'chat',
          tone: 'ok',
          tag: '201',
          log: `Created. Deal ${d} is funded, without Redis`,
        },
      ];
    },
    steps: (d) => [
      { from: 'chat', to: 'api', tone: 'signal', tag: 'Deals', log: `POST /deals/${d}/fund` },
      {
        from: 'api',
        to: 'cache',
        tone: 'cache',
        tag: 'Redis',
        log: `SET deal-${d} NX: OK, first time seen`,
      },
      { from: 'cache', to: 'api', tone: 'cache' },
      {
        from: 'api',
        to: 'db',
        tone: 'db',
        tag: 'Postgres',
        log: 'BEGIN; debit provider; credit escrow; COMMIT',
        rows: 2,
      },
      { from: 'db', to: 'api', tone: 'db' },
      { from: 'api', to: 'chat', tone: 'ok', tag: '201', log: `Created. Deal ${d} is funded` },
    ],
  },
  retry: {
    system: 'veirapay',
    label: 'Send it twice',
    icon: Repeat,
    command: (d) => `curl -X POST /deals/${d}/fund -H "Idempotency-Key: deal-${d}"`,
    broken: (d, down) => {
      if (!down.includes('cache')) return undefined;
      const start: Step[] = [
        {
          from: 'chat',
          to: 'api',
          tone: 'signal',
          tag: 'Deals',
          log: `POST /deals/${d}/fund, same key again`,
        },
        {
          from: 'api',
          to: 'cache',
          tone: 'err',
          tag: 'Redis',
          log: 'no answer, so ask the database',
        },
      ];
      return down.includes('db')
        ? [
            ...start,
            { from: 'api', to: 'db', tone: 'err', tag: 'Postgres', log: 'connection refused' },
            {
              from: 'api',
              to: 'chat',
              tone: 'err',
              tag: '503',
              log: 'Try again shortly. Refusing beats paying twice',
            },
          ]
        : [
            ...start,
            {
              from: 'api',
              to: 'db',
              tone: 'db',
              tag: 'Postgres',
              log: 'unique key already used, rolled back',
            },
            { from: 'db', to: 'api', tone: 'db' },
            { from: 'api', to: 'chat', tone: 'ok', tag: '200', log: 'OK. Still nobody pays twice' },
          ];
    },
    steps: (d) => [
      {
        from: 'chat',
        to: 'api',
        tone: 'signal',
        tag: 'Deals',
        log: `POST /deals/${d}/fund, same key again`,
      },
      {
        from: 'api',
        to: 'cache',
        tone: 'cache',
        tag: 'Redis',
        log: `SET deal-${d} NX: refused, key exists`,
      },
      { from: 'cache', to: 'api', tone: 'cache' },
      {
        from: 'api',
        to: 'chat',
        tone: 'ok',
        tag: '200',
        log: 'OK. Saved reply sent, nobody pays twice',
      },
    ],
  },
  webhook: {
    system: 'veirapay',
    label: 'Payment webhook',
    icon: Webhook,
    command: () => 'curl -X POST /webhooks/anchor -H "x-anchor-signature: $SIGNATURE"',
    broken: (d, down) => {
      const start: Step[] = [
        { from: 'pay', to: 'api', tone: 'signal', tag: 'Webhooks', log: 'signature valid' },
        ...(down.includes('cache')
          ? [
              {
                from: 'api',
                to: 'cache',
                tone: 'err',
                tag: 'Redis',
                log: 'no answer, so let the database check for repeats',
              } as Step,
            ]
          : []),
      ];
      return down.includes('db')
        ? [
            ...start,
            { from: 'api', to: 'db', tone: 'err', tag: 'Postgres', log: 'connection refused' },
            {
              from: 'api',
              to: 'pay',
              tone: 'err',
              tag: '503',
              log: 'Not saved, so the provider sends it again later',
            },
          ]
        : [
            ...start,
            {
              from: 'api',
              to: 'db',
              tone: 'db',
              tag: 'Postgres',
              log: `event is new, deal ${d} reconciled`,
            },
            { from: 'db', to: 'api', tone: 'db' },
            {
              from: 'api',
              to: 'chat',
              tone: 'ok',
              tag: 'WhatsApp',
              log: 'both sides told in the chat',
            },
            { from: 'api', to: 'pay', tone: 'ok', tag: '200', log: 'OK' },
          ];
    },
    steps: (d) => [
      { from: 'pay', to: 'api', tone: 'signal', tag: 'Webhooks', log: 'signature valid' },
      { from: 'api', to: 'cache', tone: 'cache', tag: 'Redis', log: 'event not seen before' },
      { from: 'cache', to: 'api', tone: 'cache' },
      {
        from: 'api',
        to: 'db',
        tone: 'db',
        tag: 'Postgres',
        log: `deal ${d} reconciled with the payment`,
      },
      { from: 'db', to: 'api', tone: 'db' },
      { from: 'api', to: 'chat', tone: 'ok', tag: 'WhatsApp', log: 'both sides told in the chat' },
      { from: 'api', to: 'pay', tone: 'ok', tag: '200', log: 'OK' },
    ],
  },
  forge: {
    system: 'veirapay',
    label: 'Forge a webhook',
    icon: ShieldX,
    command: () => 'curl -X POST /webhooks/anchor -H "x-anchor-signature: trust-me"',
    steps: () => [
      {
        from: 'pay',
        to: 'api',
        tone: 'signal',
        tag: 'Webhooks',
        log: 'signature does not match the body',
      },
      {
        from: 'api',
        to: 'pay',
        tone: 'err',
        tag: '401',
        log: 'Unauthorized. The database never saw it',
      },
    ],
  },
  payout: {
    system: 'veirapay',
    label: 'Lose a payout reply',
    icon: Unplug,
    command: (d) => `curl -X POST /deals/${d}/release`,
    broken: (d, down) =>
      down.includes('db')
        ? [
            {
              from: 'chat',
              to: 'api',
              tone: 'signal',
              tag: 'Deals',
              log: `POST /deals/${d}/release`,
            },
            {
              from: 'api',
              to: 'db',
              tone: 'err',
              tag: 'Postgres',
              log: 'connection refused, so no payout is sent',
            },
            {
              from: 'api',
              to: 'chat',
              tone: 'err',
              tag: '503',
              log: 'Try again shortly. The money is still in escrow',
            },
          ]
        : undefined,
    steps: (d) => [
      { from: 'chat', to: 'api', tone: 'signal', tag: 'Deals', log: `POST /deals/${d}/release` },
      {
        from: 'api',
        to: 'db',
        tone: 'db',
        tag: 'Postgres',
        log: 'payout recorded before it is sent',
      },
      { from: 'db', to: 'api', tone: 'db' },
      { from: 'api', to: 'pay', tone: 'signal', tag: 'Anchor', log: 'transfer sent to the seller' },
      { from: 'pay', to: 'api', tone: 'err', tag: 'Timeout', log: 'no reply. Did it go through?' },
      {
        from: 'api',
        to: 'db',
        tone: 'db',
        tag: 'Postgres',
        log: 'marked uncertain, automatic retry is off',
      },
      {
        from: 'api',
        to: 'chat',
        tone: 'ok',
        tag: '202',
        log: 'Being checked. The seller is never paid twice',
      },
    ],
  },
  flood: {
    system: 'veirapay',
    label: 'Flood it',
    icon: Gauge,
    command: (d, shell) =>
      ({
        powershell: `1..8 | % { curl /deals/${d} }`,
        bash: `for i in {1..8}; do curl /deals/${d} & done`,
        cmd: `for /L %i in (1,1,8) do start curl /deals/${d}`,
      })[shell],
    broken: (_, down) =>
      down.includes('cache')
        ? [
            {
              from: 'chat',
              to: 'api',
              tone: 'signal',
              burst: 8,
              tag: 'Gateway',
              log: '8 requests at once',
            },
            {
              from: 'api',
              to: 'cache',
              tone: 'err',
              tag: 'Redis',
              log: 'no answer, so count in memory instead',
            },
            { from: 'api', to: 'chat', tone: 'ok', burst: 5, tag: '200', log: 'OK, 5 served' },
            {
              from: 'api',
              to: 'chat',
              tone: 'err',
              burst: 3,
              tag: '429',
              log: 'Too Many Requests, 3 turned away',
            },
          ]
        : undefined,
    steps: () => [
      {
        from: 'chat',
        to: 'api',
        tone: 'signal',
        burst: 8,
        tag: 'Gateway',
        log: '8 requests at once',
      },
      {
        from: 'api',
        to: 'cache',
        tone: 'cache',
        burst: 8,
        tag: 'Redis',
        log: 'INCR rate-limit: 8, the limit is 5',
      },
      { from: 'cache', to: 'api', tone: 'cache' },
      { from: 'api', to: 'chat', tone: 'ok', burst: 5, tag: '200', log: 'OK, 5 served' },
      {
        from: 'api',
        to: 'chat',
        tone: 'err',
        burst: 3,
        tag: '429',
        log: 'Too Many Requests, 3 turned away',
      },
    ],
  },
  alert: {
    system: 'agrisos',
    label: 'Send a farm alert',
    icon: Siren,
    command: () => 'agrisos dial --from basic-phone --no-internet',
    broken: (_, down) => {
      const db: Step[] = down.includes('db')
        ? [
            {
              from: 'api',
              to: 'db',
              tone: 'err',
              tag: 'Mongo',
              log: 'no answer, so keep the alert in memory',
            },
          ]
        : [
            { from: 'api', to: 'db', tone: 'db', tag: 'Mongo', log: 'alert saved' },
            { from: 'db', to: 'api', tone: 'db' },
          ];
      const reach: Step[] = down.includes('sms')
        ? [
            {
              from: 'api',
              to: 'sms',
              tone: 'err',
              tag: 'Twilio',
              log: 'no answer, alert stays in the queue',
            },
            {
              from: 'api',
              to: 'phone',
              tone: 'ok',
              tag: 'USSD',
              log: '"We have your alert and will keep trying."',
            },
          ]
        : [
            { from: 'api', to: 'sms', tone: 'cache', tag: 'Twilio', log: 'SMS queued' },
            { from: 'sms', to: 'phone', tone: 'ok', tag: 'SMS', log: '"We got your alert."' },
          ];
      return [
        {
          from: 'phone',
          to: 'api',
          tone: 'signal',
          tag: 'USSD',
          log: 'farmer reports an emergency, no internet',
        },
        ...db,
        ...reach,
      ];
    },
    steps: () => [
      {
        from: 'phone',
        to: 'api',
        tone: 'signal',
        tag: 'USSD',
        log: 'farmer reports an emergency, no internet',
      },
      { from: 'api', to: 'db', tone: 'db', tag: 'Mongo', log: 'alert saved with its location' },
      { from: 'db', to: 'api', tone: 'db' },
      {
        from: 'api',
        to: 'sms',
        tone: 'cache',
        tag: 'Twilio',
        log: 'SMS queued, voice call to an expert',
      },
      {
        from: 'sms',
        to: 'phone',
        tone: 'ok',
        tag: 'SMS',
        log: '"We got your alert. An expert will call you."',
      },
    ],
  },
  report: {
    system: 'agrisos',
    label: 'Report from the web',
    icon: Globe,
    command: () => 'curl -X POST /alerts -d "crop disease on my farm"',
    broken: (_, down) => {
      const db: Step[] = down.includes('db')
        ? [
            {
              from: 'api',
              to: 'db',
              tone: 'err',
              tag: 'Mongo',
              log: 'no answer, so keep the alert in memory',
            },
          ]
        : [
            { from: 'api', to: 'db', tone: 'db', tag: 'Mongo', log: 'alert saved' },
            { from: 'db', to: 'api', tone: 'db' },
          ];
      const reach: Step[] = down.includes('sms')
        ? [
            {
              from: 'api',
              to: 'sms',
              tone: 'err',
              tag: 'Twilio',
              log: 'no answer, alert stays in the queue',
            },
            {
              from: 'api',
              to: 'web',
              tone: 'ok',
              tag: '202',
              log: 'Accepted. We will keep trying',
            },
          ]
        : [
            { from: 'api', to: 'sms', tone: 'cache', tag: 'Twilio', log: 'SMS queued' },
            { from: 'sms', to: 'phone', tone: 'ok', tag: 'SMS', log: '"We got your alert."' },
          ];
      return [
        { from: 'web', to: 'api', tone: 'signal', tag: 'Alerts', log: 'POST /alerts' },
        ...db,
        ...reach,
      ];
    },
    steps: () => [
      { from: 'web', to: 'api', tone: 'signal', tag: 'Alerts', log: 'POST /alerts' },
      { from: 'api', to: 'db', tone: 'db', tag: 'Mongo', log: 'alert saved' },
      { from: 'db', to: 'api', tone: 'db' },
      { from: 'api', to: 'sms', tone: 'cache', tag: 'Twilio', log: 'SMS queued' },
      { from: 'sms', to: 'phone', tone: 'ok', tag: 'SMS', log: 'delivered to the farmer' },
    ],
  },
};
// The services a visitor may switch off, and the words that name them in the terminal.
const killable: Record<SystemId, { id: string; label: string; word: string }[]> = {
  veirapay: [
    { id: 'cache', label: 'Redis', word: 'redis' },
    { id: 'db', label: 'PostgreSQL', word: 'postgres' },
  ],
  agrisos: [
    { id: 'sms', label: 'Twilio', word: 'twilio' },
    { id: 'db', label: 'MongoDB', word: 'mongo' },
  ],
};
const scenarioIds = Object.keys(scenarios) as ScenarioId[];

const shells: Record<Shell, { name: string; short: string; bg: string; banner: string[] }> = {
  powershell: {
    name: 'Windows PowerShell',
    short: 'PowerShell',
    bg: '#012456',
    banner: ['Windows PowerShell'],
  },
  bash: { name: 'Git Bash', short: 'Git Bash', bg: '#0b0e10', banner: [] },
  cmd: { name: 'Command Prompt', short: 'cmd', bg: '#0c0c0c', banner: ['Microsoft Windows'] },
};

function Prompt({ shell }: { shell: Shell }) {
  if (shell === 'powershell') return <span className="shrink-0">PS C:\backend&gt;&nbsp;</span>;
  if (shell === 'cmd') return <span className="shrink-0">C:\backend&gt;&nbsp;</span>;
  return (
    <span className="shrink-0">
      <span className="hidden sm:inline">
        <span className="text-ok">chika@backend</span>{' '}
        <span className="text-cache">MINGW64</span>{' '}
      </span>
      <span className="text-signal">~/backend</span> <span className="text-db">(main)</span> $&nbsp;
    </span>
  );
}

const notFound: Record<Shell, (word: string) => string> = {
  powershell: (w) => `${w} : The term '${w}' is not recognized. Type help.`,
  bash: (w) => `bash: ${w}: command not found. Type help.`,
  cmd: (w) => `'${w}' is not recognized as an internal or external command. Type help.`,
};

type Line =
  | { id: number; kind: 'command'; text: string }
  | { id: number; kind: 'log'; tone: Tone; tag: string; text: string }
  | { id: number; kind: 'text'; text: string };
type NewLine = Line extends infer L ? (L extends Line ? Omit<L, 'id'> : never) : never;

const HOP_SECONDS = 0.5;

export function RequestLab() {
  const reduced = useReducedMotion();
  const [shell, setShell] = useState<Shell>('bash');
  const [lines, setLines] = useState<Line[]>([]);
  const [typing, setTyping] = useState<{ text: string; shown: number } | null>(null);
  const [current, setCurrent] = useState<ScenarioId>('fund');
  const [steps, setSteps] = useState<Step[]>([]);
  const [index, setIndex] = useState(0);
  const [hopId, setHopId] = useState(0);
  const [rows, setRows] = useState(0);
  const [value, setValue] = useState('');
  const [down, setDown] = useState<Record<SystemId, string[]>>({ veirapay: [], agrisos: [] });
  const deal = useRef(41);
  const funded = useRef(false);
  const lineId = useRef(0);
  const started = useRef(false);
  const history = useRef<{ items: string[]; at: number }>({ items: [], at: 0 });
  const section = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const seen = useInView(section, { once: true, amount: 0.3 });

  const step = typing ? undefined : steps[index];
  const running = Boolean(typing || step);
  const last = steps[steps.length - 1];
  const systemId = scenarios[current].system;
  const system = systems[systemId];

  const print = useCallback((...added: NewLine[]) => {
    setLines((prev) =>
      [...prev, ...added.map((l) => ({ ...l, id: (lineId.current += 1) }) as Line)].slice(-60),
    );
  }, []);

  const run = useCallback(
    (id: ScenarioId, typed: boolean) => {
      started.current = true;
      const off = down[scenarios[id].system];
      const plan = (which: ScenarioId, n: number) =>
        (off.length && scenarios[which].broken?.(n, off)) || scenarios[which].steps(n);
      // Retries, webhooks and reads need a funded deal, so fund one first if there is none.
      const needsDeal = !funded.current && ['retry', 'webhook', 'payout', 'flood'].includes(id);
      const dbDown = off.includes('db');
      if (id === 'fund' || (needsDeal && deal.current === 41)) deal.current += 1;
      const d = deal.current;
      if (id === 'fund' || needsDeal) funded.current = !dbDown;
      setCurrent(id);
      // With the database down there is no deal to retry, only the failed attempt to fund it.
      setSteps(
        needsDeal && dbDown && id === 'retry'
          ? plan('fund', d)
          : [...(needsDeal && !dbDown ? plan('fund', d) : []), ...plan(id, d)],
      );
      setIndex(0);
      setHopId((n) => n + 1);
      if (!typed) setTyping({ text: scenarios[id].command(d, shell), shown: 0 });
    },
    [shell, down],
  );

  const toggle = (systemId: SystemId, id: string) => {
    if (running) return;
    const service = killable[systemId].find((k) => k.id === id);
    if (!service) return;
    started.current = true;
    const off = down[systemId].includes(id);
    setDown({
      ...down,
      [systemId]: off ? down[systemId].filter((x) => x !== id) : [...down[systemId], id],
    });
    print({
      kind: 'log',
      tone: off ? 'ok' : 'err',
      tag: off ? 'UP' : 'DOWN',
      text: off ? `${service.label} is back` : `${service.label} is off. Now send a request`,
    });
  };

  // One request on arrival, so the diagram explains itself. After that it waits.
  useEffect(() => {
    if (!seen || started.current) return;
    const timer = setTimeout(() => !started.current && run('fund', false), 500);
    return () => clearTimeout(timer);
  }, [seen, run]);

  useEffect(() => {
    if (!typing) return;
    if (reduced || typing.shown >= typing.text.length) {
      const timer = setTimeout(
        () => {
          print({ kind: 'command', text: typing.text });
          setTyping(null);
          setHopId((n) => n + 1);
        },
        reduced ? 0 : 220,
      );
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(
      () => setTyping({ ...typing, shown: typing.shown + 2 }),
      16 + Math.random() * 26,
    );
    return () => clearTimeout(timer);
  }, [typing, reduced, print]);

  useEffect(() => {
    if (!step) return;
    const travel = reduced ? 0 : HOP_SECONDS + ((step.burst ?? 1) - 1) * 0.05 + 0.06;
    const timer = setTimeout(() => {
      if (step.log) print({ kind: 'log', tone: step.tone, tag: step.tag ?? '', text: step.log });
      if (step.rows) setRows((n) => n + step.rows!);
      setIndex((i) => i + 1);
      setHopId((n) => n + 1);
    }, travel * 1000);
    return () => clearTimeout(timer);
  }, [step, reduced, print]);

  useEffect(() => {
    const el = screen.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, typing]);

  const submit = (raw: string) => {
    const text = raw.trim();
    setValue('');
    print({ kind: 'command', text });
    if (!text) return;
    history.current.items.push(text);
    history.current.at = history.current.items.length;
    const say = (...out: string[]) =>
      print(...out.map((t) => ({ kind: 'text' as const, text: t })));
    const word = text.split(/\s+/)[0].toLowerCase();
    if (word in scenarios) return run(word as ScenarioId, true);
    switch (word) {
      case 'help':
        return say(
          'VeiraPay   fund  retry  webhook  forge  payout  flood',
          'AgriSOS    alert  report',
          'Break it   kill redis  start redis  (or postgres, twilio, mongo)',
          'Me         whoami  ls  cv  contact  clear',
        );
      case 'kill':
      case 'start': {
        const target = text.split(/\s+/)[1]?.toLowerCase();
        const owner = (Object.keys(killable) as SystemId[]).find((k) =>
          killable[k].some((x) => x.word === target),
        );
        if (!owner) return say(`${word} what? Try redis, postgres, twilio or mongo.`);
        const service = killable[owner].find((x) => x.word === target)!;
        if (down[owner].includes(service.id) === (word === 'kill'))
          return say(`${service.label} is already ${word === 'kill' ? 'down' : 'up'}.`);
        return toggle(owner, service.id);
      }
      case 'whoami':
        return say('Chika Egulemu, full stack software engineer from Nigeria');
      case 'ls':
      case 'dir':
        return say('veirapay/  boundlesspay/  cxurepay/  zeroflow-lite/  agrisos/  scribewise/');
      case 'cv': {
        const a = document.createElement('a');
        a.href = site.cv;
        a.download = '';
        a.click();
        return say('Downloading the CV...');
      }
      case 'contact':
        return say(site.email, site.linkedin);
      case 'sudo':
        return say('Nice try. This one runs with least privilege.');
      case 'clear':
      case 'cls':
        return setLines([]);
      default:
        return say(notFound[shell](word));
    }
  };

  const hop: Hop | null = step ? { id: hopId, ...step } : null;
  const lastLine = lines[lines.length - 1];

  return (
    <div
      ref={section}
      className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]"
    >
      <div className="flex flex-col border-b bg-panel/60 lg:border-b-0 lg:border-r">
        <div className="flex flex-1 items-center p-4 sm:p-6">
          <FlowGraph
            key={systemId}
            nodes={system.nodes}
            edges={system.edges}
            hop={hop}
            active={step ? step.from : !typing && last ? last.to : null}
            activeTone={step ? step.tone : last ? last.tone : 'signal'}
            seconds={reduced ? 0 : HOP_SECONDS}
            down={down[systemId]}
            onNode={(id) => toggle(systemId, id)}
            wideSize={[470, 250]}
            tallSize={[340, 320]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t px-5 py-5 sm:px-8">
          <h3 className="w-full font-bold">Take something down</h3>
          {killable[systemId].map(({ id, label }) => {
            const off = down[systemId].includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={off}
                aria-disabled={running}
                onClick={() => toggle(systemId, id)}
                className={cn(
                  'inline-flex h-11 items-center gap-2 rounded-lg border px-3.5 text-[0.9375rem] font-semibold transition-colors duration-150 aria-disabled:cursor-wait',
                  off ? 'border-err text-err' : 'hover:bg-accent',
                )}
              >
                <Power className="h-4 w-4" aria-hidden />
                {label} {off ? 'is down' : ''}
              </button>
            );
          })}
        </div>
        <div className="space-y-4 border-t px-5 py-5 sm:px-8">
          {(['veirapay', 'agrisos'] as const).map((id) => (
            <div key={id}>
              <h3 className="mb-2 font-bold">
                {id === 'veirapay'
                  ? 'VeiraPay, payments in a chat'
                  : 'AgriSOS, help without internet'}
              </h3>
              <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
                {scenarioIds
                  .filter((s) => scenarios[s].system === id)
                  .map((s) => {
                    const { icon: Icon, label } = scenarios[s];
                    return (
                      <button
                        key={s}
                        type="button"
                        aria-disabled={running}
                        onClick={() => !running && run(s, false)}
                        className={cn(
                          'inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-[0.9375rem] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97]',
                          current === s
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'hover:bg-accent aria-disabled:cursor-wait',
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden />
                        {label}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <TerminalWindow
        style={{ backgroundColor: shells[shell].bg }}
        className="rounded-none border-0 shadow-none transition-colors duration-300"
        tabs={(Object.keys(shells) as Shell[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={shell === id}
            aria-label={`Use ${shells[id].name}`}
            onClick={() => setShell(id)}
            style={shell === id ? { backgroundColor: shells[id].bg } : undefined}
            className={cn(
              'h-9 whitespace-nowrap rounded-t-lg px-3 text-sm transition-colors duration-150 sm:px-4',
              shell === id
                ? 'font-semibold'
                : 'text-muted-foreground hover:bg-white/10 hover:text-foreground',
            )}
          >
            {shells[id].short}
          </button>
        ))}
      >
        <div className="relative h-[21rem] sm:h-[27rem] lg:h-auto lg:min-h-[26rem] lg:flex-1">
          <div
            ref={screen}
            onClick={() =>
              !window.getSelection()?.toString() && input.current?.focus({ preventScroll: true })
            }
            className="absolute inset-0 cursor-text overflow-y-auto p-4 font-mono text-[0.8125rem] leading-6 sm:p-5"
          >
            {shells[shell].banner.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <p className="mb-3 text-muted-foreground">
              A simplified model, running in your browser. Type help, or press a button.
            </p>
            {lines.map((line) =>
              line.kind === 'command' ? (
                <p key={line.id} className="mt-2 break-words">
                  <Prompt shell={shell} />
                  {line.text}
                </p>
              ) : line.kind === 'text' ? (
                <p key={line.id} className="whitespace-pre-wrap break-words">
                  {line.text}
                </p>
              ) : (
                <p
                  key={line.id}
                  className="flex gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2"
                >
                  <span className={cn('w-[4.75rem] shrink-0 font-semibold', toneText[line.tone])}>
                    {line.tag}
                  </span>
                  <span className="min-w-0 break-words">{line.text}</span>
                </p>
              ),
            )}
            {typing ? (
              <p className="mt-2 break-words" aria-hidden>
                <Prompt shell={shell} />
                {typing.text.slice(0, typing.shown)}
                <span className="ml-px inline-block h-4 w-2 translate-y-0.5 bg-foreground" />
              </p>
            ) : (
              <form
                className={cn('mt-2 flex', step && 'invisible')}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!running) submit(value);
                }}
              >
                <Prompt shell={shell} />
                <input
                  ref={input}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
                    e.preventDefault();
                    const past = history.current;
                    past.at = Math.max(
                      0,
                      Math.min(past.items.length, past.at + (e.key === 'ArrowUp' ? -1 : 1)),
                    );
                    setValue(past.items[past.at] ?? '');
                  }}
                  aria-label="Terminal command. Type help for a list."
                  placeholder="help"
                  autoCapitalize="off"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="terminal-input min-w-0 flex-1 bg-transparent text-base sm:text-[length:inherit] caret-signal placeholder:text-muted-foreground"
                />
              </form>
            )}
          </div>
        </div>
        {/* The request as a trace: one segment for each hop, in the colour of the service it touched */}
        <div
          aria-hidden
          className="flex h-7 items-center gap-1 border-t border-white/15 px-4 sm:px-5"
        >
          {steps.map((s, i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 flex-1 overflow-hidden rounded-full bg-white/10',
                toneText[s.tone],
              )}
            >
              <span
                className="block h-full origin-left bg-current ease-linear"
                style={{
                  transform: `scaleX(${!typing && i <= index ? 1 : 0})`,
                  transition:
                    i === index && !typing && !reduced
                      ? `transform ${HOP_SECONDS}s linear`
                      : 'none',
                }}
              />
            </span>
          ))}
        </div>
        <p className="flex justify-between gap-4 border-t border-white/15 px-4 py-2.5 text-sm tabular-nums sm:px-5">
          <span>{running ? 'Request in flight' : 'Ready'}</span>
          <span>
            Ledger rows: <strong>{rows}</strong>
          </span>
        </p>
        <p role="status" className="sr-only">
          {!running && lastLine ? lastLine.text : ''}
        </p>
      </TerminalWindow>
    </div>
  );
}
