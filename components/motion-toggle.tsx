'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

/** Stops the background and particle motion for anyone who finds it distracting. */
export function MotionToggle() {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      className="inline-flex h-11 items-center gap-2 rounded-lg px-3 hover:text-foreground"
      onClick={() => {
        document.documentElement.dataset.motion = paused ? 'on' : 'paused';
        setPaused(!paused);
      }}
    >
      <Icon className="h-4 w-4" aria-hidden />
      {paused ? 'Play background motion' : 'Pause background motion'}
    </button>
  );
}
