'use client';

import React, { useState, useRef } from 'react';
import SolarMonoliths, { ArchLayoutId, SolarMonolithsTheme } from './SolarMonoliths';
import { useTheme } from '@/hooks/useTheme';
import { RotateCw } from 'lucide-react';

export function SolarMonolithsLabWrapper() {
  const { theme: currentTheme } = useTheme();
  const [layoutId, setLayoutId] = useState<ArchLayoutId>('monoliths');
  const [altitudeDeg, setAltitudeDeg] = useState<number>(38);
  const [slowOrbit, setSlowOrbit] = useState<boolean>(true);
  const telemetryRef = useRef<HTMLDivElement>(null);

  const solarTheme: SolarMonolithsTheme = currentTheme === 'light' ? 'light' : 'dark';

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-theme-border bg-theme-surface/80 backdrop-blur-md text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-theme-muted uppercase tracking-wider text-[11px] font-semibold">Layout:</span>
          {(['monoliths', 'courtyard', 'colonnade'] as ArchLayoutId[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLayoutId(l)}
              className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] transition-all ${
                layoutId === l
                  ? 'bg-amber-500 text-zinc-950 font-bold'
                  : 'bg-theme-surface border border-theme-border text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-theme-muted uppercase tracking-wider text-[11px] font-semibold">Sun Alt:</span>
          <input
            type="range"
            min="15"
            max="75"
            value={altitudeDeg}
            onChange={(e) => setAltitudeDeg(Number(e.target.value))}
            className="w-24 accent-amber-500 cursor-pointer"
          />
          <span className="text-theme-primary font-bold min-w-[28px]">{altitudeDeg}°</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSlowOrbit((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] transition-all ${
              slowOrbit
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 font-semibold'
                : 'bg-theme-surface border border-theme-border text-theme-muted'
            }`}
          >
            <RotateCw size={12} className={slowOrbit ? 'animate-spin' : ''} />
            <span>Orbit: {slowOrbit ? 'ON' : 'OFF'}</span>
          </button>

          <div ref={telemetryRef} className="text-theme-muted text-[11px] font-mono">
            AZ 000° · ALT 38°
          </div>
        </div>
      </div>

      {/* Interactive Canvas Container */}
      <div className="w-full h-[540px] rounded-2xl overflow-hidden border border-theme-border shadow-2xl relative">
        <SolarMonoliths
          theme={solarTheme}
          layoutId={layoutId}
          altitudeDeg={altitudeDeg}
          slowOrbit={slowOrbit}
          telemetryRef={telemetryRef}
          className="w-full h-full"
        />
        <div className="pointer-events-none absolute bottom-3 left-3.5 rounded-md px-2.5 py-1 font-mono text-[10.5px] bg-black/60 border border-white/10 text-white/80">
          Drag pointer to adjust sun position in real time · Convex hull shadow casting
        </div>
      </div>
    </div>
  );
}
