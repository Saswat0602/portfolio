'use client';

import React, { useState, useRef } from 'react';
import LiquidInk, {
  LiquidInkCohesion,
  LiquidInkCursorMode,
  LiquidInkStyle,
  LiquidInkTheme,
} from './LiquidInk';
import { useTheme } from '@/hooks/useTheme';

export function LiquidInkLabWrapper() {
  const { theme: currentTheme } = useTheme();
  const [cursorMode, setCursorMode] = useState<LiquidInkCursorMode>('merge');
  const [inkStyle, setInkStyle] = useState<LiquidInkStyle>('sumi');
  const [cohesion, setCohesion] = useState<LiquidInkCohesion>('tight');
  const telemetryRef = useRef<HTMLDivElement>(null);

  const inkTheme: LiquidInkTheme = currentTheme === 'light' ? 'light' : 'dark';

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-theme-border bg-theme-surface/80 backdrop-blur-md text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-theme-muted uppercase tracking-wider text-[11px] font-semibold">Pointer Mode:</span>
          {(['merge', 'divide'] as LiquidInkCursorMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setCursorMode(m)}
              className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] transition-all ${
                cursorMode === m
                  ? 'bg-rose-500 text-white font-bold'
                  : 'bg-theme-surface border border-theme-border text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-theme-muted uppercase tracking-wider text-[11px] font-semibold">Ink Render:</span>
          {(['sumi', 'contour'] as LiquidInkStyle[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setInkStyle(s)}
              className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] transition-all ${
                inkStyle === s
                  ? 'bg-emerald-500 text-white font-bold'
                  : 'bg-theme-surface border border-theme-border text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-theme-muted uppercase tracking-wider text-[11px] font-semibold">Cohesion:</span>
          {(['tight', 'loose'] as LiquidInkCohesion[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCohesion(c)}
              className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] transition-all ${
                cohesion === c
                  ? 'bg-sky-500 text-white font-bold'
                  : 'bg-theme-surface border border-theme-border text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div ref={telemetryRef} className="text-theme-muted text-[11px] font-mono">
          Metaball Fluid Simulation
        </div>
      </div>

      {/* Interactive Canvas Container */}
      <div className="w-full h-[540px] rounded-2xl overflow-hidden border border-theme-border shadow-2xl relative">
        <LiquidInk
          theme={inkTheme}
          cursorMode={cursorMode}
          inkStyle={inkStyle}
          cohesion={cohesion}
          telemetryRef={telemetryRef}
          className="w-full h-full"
        />
        <div className="pointer-events-none absolute bottom-3 left-3.5 rounded-md px-2.5 py-1 font-mono text-[10.5px] bg-black/60 border border-white/10 text-white/80">
          Move cursor to stir droplets · Click to trigger tactile surface wave ripple
        </div>
      </div>
    </div>
  );
}
