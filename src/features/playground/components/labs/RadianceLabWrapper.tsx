'use client';

import React, { useState, useRef } from 'react';
import Radiance2D, { RadianceMoodId, RadianceSceneId, RadianceTheme } from './Radiance2D';
import { useTheme } from '@/hooks/useTheme';

export function RadianceLabWrapper() {
  const { theme: currentTheme } = useTheme();
  const [sceneId, setSceneId] = useState<RadianceSceneId>('pillars');
  const [moodId, setMoodId] = useState<RadianceMoodId>('cobalt');
  const telemetryRef = useRef<HTMLDivElement>(null);

  const radianceTheme: RadianceTheme = currentTheme === 'light' ? 'light' : 'dark';

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-theme-border bg-theme-surface/80 backdrop-blur-md text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-theme-muted uppercase tracking-wider text-[11px] font-semibold">Scene:</span>
          {(['pillars', 'gate', 'grid'] as RadianceSceneId[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSceneId(s)}
              className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] transition-all ${
                sceneId === s
                  ? 'bg-theme-accent text-white dark:text-zinc-950 font-bold'
                  : 'bg-theme-surface border border-theme-border text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-theme-muted uppercase tracking-wider text-[11px] font-semibold">Mood:</span>
          {(['cobalt', 'warm', 'daylight'] as RadianceMoodId[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMoodId(m)}
              className={`px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] transition-all ${
                moodId === m
                  ? 'bg-blue-500 text-white font-bold'
                  : 'bg-theme-surface border border-theme-border text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div ref={telemetryRef} className="text-theme-muted text-[11px] font-mono">
          GPU WebGL 2D Global Illumination
        </div>
      </div>

      {/* Interactive WebGL Canvas Container */}
      <div className="w-full h-[540px] rounded-2xl overflow-hidden border border-theme-border shadow-2xl relative">
        <Radiance2D
          theme={radianceTheme}
          sceneId={sceneId}
          moodId={moodId}
          telemetryRef={telemetryRef}
          className="w-full h-full"
        />
      </div>
    </div>
  );
}
