'use client';

import React, { useState, useRef } from 'react';
import SpringCraft, { SpringCraftTheme, SpringProfileId } from './SpringCraft';
import { useTheme } from '@/hooks/useTheme';

export function SpringCraftLabWrapper() {
  const { theme: currentTheme } = useTheme();
  const [profileId, setProfileId] = useState<SpringProfileId>('editorial');
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const telemetryRef = useRef<HTMLDivElement>(null);

  const springTheme: SpringCraftTheme = currentTheme === 'light' ? 'light' : 'dark';

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-theme-border bg-theme-surface/80 backdrop-blur-md text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-theme-muted uppercase tracking-wider text-[11px] font-semibold">RK4 Preset:</span>
          {(['crisp', 'editorial', 'bounce'] as SpringProfileId[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setProfileId(p)}
              className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] transition-all ${
                profileId === p
                  ? 'bg-emerald-500 text-white font-bold'
                  : 'bg-theme-surface border border-theme-border text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] transition-all ${
              soundOn
                ? 'bg-theme-accent text-white dark:text-zinc-950 font-bold'
                : 'bg-theme-surface border border-theme-border text-theme-muted'
            }`}
          >
            Tactile Audio: {soundOn ? 'ON' : 'MUTED'}
          </button>

          <div ref={telemetryRef} className="text-theme-muted text-[11px] font-mono">
            RK4 Spring Mechanics · Web Audio Synthesized
          </div>
        </div>
      </div>

      {/* SpringCraft Interactive Studio Container */}
      <div className="w-full min-h-[580px] rounded-2xl overflow-hidden border border-theme-border shadow-2xl relative bg-theme-surface">
        <SpringCraft
          theme={springTheme}
          profileId={profileId}
          soundOn={soundOn}
          telemetryRef={telemetryRef}
          className="w-full h-full"
        />
      </div>
    </div>
  );
}
