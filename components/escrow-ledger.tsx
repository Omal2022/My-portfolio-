'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, FilePlus2, Lock, RotateCcw, Scale, Undo2 } from 'lucide-react';
import { FlowGraph, type GraphNode, type Hop, type Tone } from '@/components/flow-graph';
import { Button } from '@/components/ui/button';

type State = 'created' | 'funded' | 'disputed' | 'released' | 'refunded';
type Entry = { id: number; account: string; side: 'debit' | 'credit' };
type Posting = [debit: string, credit: string];

const AMOUNT = 45000;
const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`;

const nodes: GraphNode[] = [
  { id: 'created', label: 'Created', icon: FilePlus2, wide: [80, 60], tall: [78, 42] },
  { id: 'funded', label: 'In escrow', icon: Lock, wide: [320, 60], tall: [78, 160] },
  { id: 'released', label: 'Released', icon: Check, wide: [560, 60], tall: [262, 160] },
  { id: 'disputed', label: 'Disputed', icon: Scale, wide: [320, 210], tall: [78, 278] },
  { id: 'refunded', label: 'Refunded', icon: Undo2, wide: [560, 210], tall: [262, 278] },
];
const edges: [State, State][] = [
  ['created', 'funded'],
  ['funded', 'released'],
  ['funded', 'disputed'],
  ['disputed', 'released'],
  ['disputed', 'refunded'],
];

// Each state lists the only moves allowed out of it, and what each move posts.
const machine: Record<
  State,
  { tone: Tone; detail: string; moves: { label: string; to: State; posting?: Posting }[] }
> = {
  created: {
    tone: 'signal',
    detail: 'The deal is agreed. No money has moved.',
    moves: [{ label: 'Fund escrow', to: 'funded', posting: ['Payment provider', 'Escrow held'] }],
  },
  funded: {
    tone: 'signal',
    detail: 'The buyer has paid. The seller can ship safely.',
    moves: [
      { label: 'Confirm delivery', to: 'released', posting: ['Escrow held', 'Seller wallet'] },
      { label: 'Raise dispute', to: 'disputed' },
    ],
  },
  disputed: {
    tone: 'err',
    detail: 'The money is frozen until someone decides.',
    moves: [
      { label: 'Refund buyer', to: 'refunded', posting: ['Escrow held', 'Buyer wallet'] },
      { label: 'Pay seller', to: 'released', posting: ['Escrow held', 'Seller wallet'] },
    ],
  },
  released: { tone: 'ok', detail: 'The seller is paid and escrow is back to zero.', moves: [] },
  refunded: {
    tone: 'ok',
    detail: 'The buyer has their money and escrow is back to zero.',
    moves: [],
  },
};

export function EscrowLedger() {
  const reduced = useReducedMotion();
  const [state, setState] = useState<State>('created');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [hop, setHop] = useState<Hop | null>(null);
  const { detail, moves, tone } = machine[state];

  const total = (side: Entry['side']) => entries.filter((e) => e.side === side).length * AMOUNT;

  const move = (to: State, posting?: Posting) => {
    setHop({ id: (hop?.id ?? 0) + 1, from: state, to, tone: machine[to].tone });
    setState(to);
    if (posting) {
      setEntries((prev) => [
        ...prev,
        { id: prev.length, account: posting[0], side: 'debit' },
        { id: prev.length + 1, account: posting[1], side: 'credit' },
      ]);
    }
  };

  return (
    <div className="grid overflow-hidden rounded-xl border bg-panel lg:grid-cols-[1.35fr_1fr]">
      <div className="flex flex-col p-4 sm:p-6">
        <FlowGraph
          nodes={nodes}
          edges={edges}
          hop={hop}
          active={state}
          activeTone={tone}
          directed
          seconds={reduced ? 0 : 0.5}
          wideSize={[640, 260]}
          tallSize={[340, 320]}
        />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p aria-live="polite" className="text-lg font-semibold">
            <span className="sr-only">{nodes.find((n) => n.id === state)!.label}. </span>
            {detail}
          </p>
          <div className="flex flex-wrap gap-2">
            {moves.map((m, i) => (
              <Button
                key={m.label}
                variant={i === 0 ? 'default' : 'outline'}
                className="h-11 text-[0.9375rem] font-semibold"
                onClick={() => move(m.to, m.posting)}
              >
                {m.label}
              </Button>
            ))}
            {moves.length === 0 && (
              <Button
                variant="outline"
                className="h-11 text-[0.9375rem] font-semibold"
                onClick={() => {
                  setHop(null);
                  setState('created');
                  setEntries([]);
                }}
              >
                <RotateCcw className="mr-2 h-4 w-4" aria-hidden />
                New deal
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="border-t p-4 sm:p-6 lg:border-l lg:border-t-0">
        {/* Room for four postings, so the panel never changes height */}
        <div className="min-h-[13.5rem] sm:min-h-[17rem]">
          <table className="w-full tabular-nums">
            <caption className="pb-3 text-left text-lg font-bold">Ledger</caption>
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
                    <td className="py-2.5">{e.account}</td>
                    <td className="py-2.5 text-right text-signal">
                      {e.side === 'debit' && naira(AMOUNT)}
                    </td>
                    <td className="py-2.5 text-right text-ok">
                      {e.side === 'credit' && naira(AMOUNT)}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
            <tfoot className="font-bold">
              <tr>
                <td className="py-2.5">Balanced</td>
                <td className="py-2.5 text-right">{naira(total('debit'))}</td>
                <td className="py-2.5 text-right">{naira(total('credit'))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
