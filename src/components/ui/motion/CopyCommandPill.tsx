'use client';

import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CopyCommandPillProps {
  value: string;
  label?: string;
  className?: string;
}

export function CopyCommandPill({
  value,
  label,
  className = '',
}: CopyCommandPillProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`group relative inline-flex items-center gap-3 rounded-full border border-black/10 dark:border-white/10 bg-theme-surface/80 px-4 py-2 font-mono text-xs text-theme-primary backdrop-blur-md transition-all hover:border-blue-500/40 hover:bg-theme-surface active:scale-[0.98] ${className}`}
      aria-label={`Copy ${value}`}
    >
      <Terminal className="h-3.5 w-3.5 text-blue-500 transition-transform group-hover:scale-110" />
      <span className="text-theme-muted font-medium">$</span>
      <span className="font-semibold">{label || value}</span>
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors ${
          copied
            ? 'bg-emerald-500/20 text-emerald-400'
            : 'bg-black/5 dark:bg-white/5 text-theme-muted group-hover:text-theme-primary'
        }`}
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 stroke-[2.5]" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-3 w-3 stroke-[2]" />
            Copy
          </>
        )}
      </span>
    </button>
  );
}
