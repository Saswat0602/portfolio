'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Terminal, Sparkles } from 'lucide-react';
import { DevTerminalRunner } from './DevTerminalRunner';

interface DevTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DevTerminalModal({ isOpen, onClose }: DevTerminalModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8">
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Modal Dialog Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', damping: 26, stiffness: 340 }}
            className="relative z-10 w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-theme-border bg-theme-base/95 shadow-2xl overflow-hidden backdrop-blur-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="terminal-modal-title"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-theme-border bg-theme-surface/80 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                  <Terminal size={16} />
                </div>
                <div>
                  <h3 id="terminal-modal-title" className="text-sm font-bold font-mono text-theme-primary flex items-center gap-2">
                    Developer Terminal &amp; AI Command Runner
                    <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <Sparkles size={10} /> Live CLI
                    </span>
                  </h3>
                  <p className="text-[11px] font-mono text-theme-muted hidden sm:block">
                    Interactive engineering shell with instant telemetry, project inspection &amp; commands
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block text-[11px] font-mono text-theme-muted px-2 py-1 rounded border border-theme-border bg-theme-surface">
                  ESC to close
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg border border-theme-border bg-theme-surface hover:bg-theme-hover hover:border-theme-accent flex items-center justify-center text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer"
                  aria-label="Close terminal"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Terminal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              <DevTerminalRunner />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
