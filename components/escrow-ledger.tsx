'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  CheckCheck,
  FilePlus2,
  Lock,
  RotateCcw,
  Scale,
  ShieldAlert,
  Undo2,
} from 'lucide-react';
import { FlowGraph, type GraphNode, type Hop, type Tone } from '@/components/flow-graph';
import { TechIcon } from '@/components/tech-icon';
import { cn } from '@/lib/utils';

type State = 'created' | 'funded' | 'disputed' | 'released' | 'refunded';
type Entry = { id: number; account: string; side: 'debit' | 'credit' };
type Move = { label: string; to: State; posting?: [debit: string, credit: string]; reply: string };
type Message = { id: number; mine: boolean; text: string };

const AMOUNT = 45000;
const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`;

const nodes: GraphNode[] = [
  { id: 'created', label: 'Created', icon: FilePlus2, wide: [80, 50], tall: [78, 42] },
  { id: 'funded', label: 'In escrow', icon: Lock, wide: [320, 50], tall: [78, 160] },
  { id: 'released', label: 'Released', icon: Check, wide: [560, 50], tall: [262, 160] },
  { id: 'disputed', label: 'Disputed', icon: Scale, wide: [320, 180], tall: [78, 278] },
  { id: 'refunded', label: 'Refunded', icon: Undo2, wide: [560, 180], tall: [262, 278] },
];
const edges: [State, State][] = [
  ['created', 'funded'],
  ['funded', 'released'],
  ['funded', 'disputed'],
  ['disputed', 'released'],
  ['disputed', 'refunded'],
];

// Each state lists the only moves allowed out of it, what each move posts, and one that is refused.
const machine: Record<
  State,
  { tone: Tone; detail: string; moves: Move[]; cheat: { label: string; reason: string } }
> = {
  created: {
    tone: 'signal',
    detail: 'The deal is agreed. No money has moved.',
    moves: [
      {
        label: `Pay ${naira(AMOUNT)}`,
        to: 'funded',
        posting: ['Payment provider', 'Escrow held'],
        reply: 'Payment received. We are holding it until your sneakers arrive.',
      },
    ],
    cheat: { label: 'Release it unpaid', reason: 'There is nothing in escrow to release.' },
  },
  funded: {
    tone: 'signal',
    detail: 'The buyer has paid. The seller can ship safely.',
    moves: [
      {
        label: 'They arrived, thanks',
        to: 'released',
        posting: ['Escrow held', 'Seller wallet'],
        reply: `Great. The seller has their ${naira(AMOUNT)}.`,
      },
      {
        label: 'Something is wrong',
        to: 'disputed',
        reply: 'Sorry about that. The money is frozen until this is settled.',
      },
    ],
    cheat: { label: 'Fund it twice', reason: 'This deal is already funded.' },
  },
  disputed: {
    tone: 'err',
    detail: 'The money is frozen until someone decides.',
    moves: [
      {
        label: 'Refund me',
        to: 'refunded',
        posting: ['Escrow held', 'Buyer wallet'],
        reply: `Settled. ${naira(AMOUNT)} is back in your wallet.`,
      },
      {
        label: 'We sorted it, pay them',
        to: 'released',
        posting: ['Escrow held', 'Seller wallet'],
        reply: 'Settled. The seller has been paid.',
      },
    ],
    cheat: { label: 'Withdraw while frozen', reason: 'A disputed deal cannot be withdrawn.' },
  },
  released: {
    tone: 'ok',
    detail: 'The seller is paid and escrow is back to zero.',
    moves: [],
    cheat: { label: 'Pay the seller again', reason: 'This deal is closed.' },
  },
  refunded: {
    tone: 'ok',
    detail: 'The buyer has their money and escrow is back to zero.',
    moves: [],
    cheat: { label: 'Refund it again', reason: 'This deal is closed.' },
  },
};

const opening: Message[] = [
  { id: 0, mine: true, text: 'Hi' },
  {
    id: 1,
    mine: false,
    text: `You have a deal: sneakers for ${naira(AMOUNT)}. Pay into escrow and the seller will ship.`,
  },
];

/** One deal from both ends: the buyer's chat on the left, the state machine and the books on the right. */
export function EscrowLedger() {
  const reduced = useReducedMotion();
  const [state, setState] = useState<State>('created');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [messages, setMessages] = useState(opening);
  const [reply, setReply] = useState<string | null>(null);
  const [refused, setRefused] = useState<{ n: number; reason: string } | null>(null);
  const [hop, setHop] = useState<Hop | null>(null);
  const chat = useRef<HTMLDivElement>(null);
  const { detail, moves, tone, cheat } = machine[state];

  const total = (side: Entry['side']) => entries.filter((e) => e.side === side).length * AMOUNT;

  useEffect(() => {
    if (!reply) return;
    const timer = setTimeout(
      () => {
        setMessages((prev) => [...prev, { id: prev.length, mine: false, text: reply }]);
        setReply(null);
      },
      reduced ? 0 : 900,
    );
    return () => clearTimeout(timer);
  }, [reply, reduced]);

  useEffect(() => {
    const el = chat.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, reply]);

  const move = ({ label, to, posting, reply: answer }: Move) => {
    setHop({ id: (hop?.id ?? 0) + 1, from: state, to, tone: machine[to].tone });
    setState(to);
    setRefused(null);
    setMessages((prev) => [...prev, { id: prev.length, mine: true, text: label }]);
    setReply(answer);
    if (posting) {
      setEntries((prev) => [
        ...prev,
        { id: prev.length, account: posting[0], side: 'debit' },
        { id: prev.length + 1, account: posting[1], side: 'credit' },
      ]);
    }
  };

  const restart = () => {
    setHop(null);
    setState('created');
    setEntries([]);
    setRefused(null);
    setReply(null);
    setMessages(opening);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="dark flex flex-col border-b bg-[#0b141a] text-[#e9edef] lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 bg-[#202c33] px-5 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display text-sm font-extrabold text-primary-foreground">
            V
          </span>
          <p className="leading-tight">
            <span className="block font-bold">VeiraPay</span>
            <span className="text-sm text-[#aebac1]">{reply ? 'typing...' : 'Example chat'}</span>
          </p>
          <TechIcon name="whatsapp" width={20} height={20} className="ml-auto" />
        </div>
        <div
          ref={chat}
          aria-live="polite"
          className="h-72 space-y-2 overflow-y-auto p-4 lg:h-auto lg:min-h-[18rem] lg:max-h-[24rem] lg:flex-1"
        >
          {messages.map((m) => (
            <p
              key={m.id}
              className={cn(
                'w-fit max-w-[85%] rounded-lg px-3 py-2 leading-snug motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2',
                m.mine ? 'ml-auto rounded-tr-none bg-[#005c4b]' : 'rounded-tl-none bg-[#202c33]',
              )}
            >
              <span className="sr-only">{m.mine ? 'You: ' : 'VeiraPay: '}</span>
              {m.text}
              {m.mine && (
                <CheckCheck
                  className="ml-2 inline h-4 w-4 align-text-bottom text-[#53bdeb]"
                  aria-hidden
                />
              )}
            </p>
          ))}
          {reply && (
            <p
              aria-hidden
              className="flex w-fit gap-1 rounded-lg rounded-tl-none bg-[#202c33] px-3 py-3.5"
            >
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  className="h-1.5 w-1.5 rounded-full bg-[#aebac1] motion-safe:animate-pulse"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </p>
          )}
        </div>
        {/* Room for two replies, so nothing below moves */}
        <div className="flex min-h-[7.5rem] flex-col justify-end gap-2 p-4 pt-0">
          {moves.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => move(m)}
              className="h-12 rounded-lg bg-[#202c33] px-4 font-semibold text-[#53d2b0] transition-[background-color,transform] duration-150 hover:bg-[#2a3942] active:scale-[0.98]"
            >
              {m.label}
            </button>
          ))}
          {moves.length === 0 && (
            <button
              type="button"
              onClick={restart}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#202c33] px-4 font-semibold text-[#53d2b0] transition-[background-color,transform] duration-150 hover:bg-[#2a3942] active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              Start a new deal
            </button>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col bg-panel/60">
        <div className="p-4 sm:p-6">
          <FlowGraph
            nodes={nodes}
            edges={edges}
            hop={hop}
            active={state}
            activeTone={refused ? 'err' : tone}
            directed
            seconds={reduced ? 0 : 0.5}
            wideSize={[640, 220]}
            tallSize={[340, 320]}
          />
        </div>
        <div className="flex flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y px-5 py-4 sm:px-8">
          <p
            aria-live="polite"
            className="min-h-[3.5rem] max-w-[34ch] flex-1 basis-56 text-lg font-semibold leading-snug"
          >
            {refused ? (
              <motion.span
                key={refused.n}
                className="block text-err"
                initial={reduced ? false : { x: 0 }}
                animate={reduced ? undefined : { x: [0, -7, 6, -4, 2, 0] }}
                transition={{ duration: 0.35 }}
              >
                Refused. {refused.reason} Nothing was written.
              </motion.span>
            ) : (
              <>
                <span className="sr-only">{nodes.find((n) => n.id === state)!.label}. </span>
                {detail}
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => setRefused({ n: (refused?.n ?? 0) + 1, reason: cheat.reason })}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-err px-4 font-semibold text-err transition-[background-color,transform] duration-150 hover:bg-err/10 active:scale-[0.97]"
          >
            <ShieldAlert className="h-4 w-4" aria-hidden />
            {cheat.label}
          </button>
        </div>
        {/* Room for four postings, so the panel never changes height */}
        <div className="min-h-[18rem] px-5 py-4 sm:px-8">
          <table className="w-full tabular-nums">
            <caption className="pb-2 text-left text-lg font-bold">Ledger</caption>
            <thead className="border-b text-sm text-muted-foreground">
              <tr>
                <th scope="col" className="py-2 text-left font-medium">
                  Account
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Debit
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Credit
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {entries.map((e, i) => (
                  <motion.tr
                    key={e.id}
                    initial={{ opacity: 0, x: reduced ? 0 : 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: reduced ? 0 : 0.35 + (i % 2) * 0.1,
                      ease: [0.2, 0, 0, 1],
                    }}
                    className="border-b"
                  >
                    <td className="py-2">{e.account}</td>
                    <td className="py-2 text-right text-signal">
                      {e.side === 'debit' && naira(AMOUNT)}
                    </td>
                    <td className="py-2 text-right text-ok">
                      {e.side === 'credit' && naira(AMOUNT)}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
            <tfoot className="font-bold">
              <tr>
                <td className="py-2">
                  <span className="inline-flex items-center gap-2">
                    Balanced
                    <Check className="h-4 w-4 text-ok" aria-hidden />
                  </span>
                </td>
                <td className="py-2 text-right">{naira(total('debit'))}</td>
                <td className="py-2 text-right">{naira(total('credit'))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
