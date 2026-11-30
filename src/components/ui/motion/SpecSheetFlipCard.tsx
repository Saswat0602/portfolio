'use client';

import React, { useState } from 'react';
import { FlipHorizontal } from 'lucide-react';

interface SpecSheetFlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  className?: string;
  flipButtonLabel?: string;
}

export function SpecSheetFlipCard({
  front,
  back,
  className = '',
  flipButtonLabel = 'Specs',
}: SpecSheetFlipCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className={`group relative h-full w-full [perspective:1200px] ${className}`}
    >
      {/* 3D Flipping Card Container */}
      <div
        className="relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none"
        style={{
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front Face */}
        <div
          aria-hidden={flipped}
          className={`h-full w-full [backface-visibility:hidden] [-webkit-backface-visibility:hidden] ${
            flipped ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {front}
          <button
            type="button"
            tabIndex={flipped ? -1 : 0}
            onClick={(e) => {
              e.stopPropagation();
              setFlipped(true);
            }}
            className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-black/10 dark:border-white/10 bg-theme-surface/80 px-2.5 py-1 text-[11px] font-mono font-medium text-theme-secondary backdrop-blur-md transition-all hover:border-blue-500/40 hover:text-theme-primary active:scale-95 cursor-pointer"
            aria-label="View Technical Specifications"
          >
            <FlipHorizontal className="h-3 w-3 text-blue-500" />
            <span>{flipButtonLabel}</span>
          </button>
        </div>

        {/* Back Face (Technical Spec Sheet) */}
        <div
          aria-hidden={!flipped}
          className={`absolute inset-0 h-full w-full overflow-hidden rounded-2xl border border-blue-500/30 bg-theme-surface/95 p-6 backdrop-blur-xl [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)] shadow-xl flex flex-col justify-between ${
            flipped ? 'pointer-events-auto z-20' : 'pointer-events-none z-0'
          }`}
        >
          <div className="relative z-10 flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-theme-primary">
                Technical Specifications
              </span>
            </div>
            <button
              type="button"
              tabIndex={flipped ? 0 : -1}
              onClick={(e) => {
                e.stopPropagation();
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 px-2.5 py-1 text-[11px] font-mono text-theme-muted hover:text-theme-primary cursor-pointer"
            >
              <FlipHorizontal className="h-3 w-3" />
              <span>Back</span>
            </button>
          </div>

          <div className="relative z-10 flex-1 overflow-y-auto py-4">
            {back}
          </div>
        </div>
      </div>
    </div>
  );
}
