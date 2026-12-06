'use client';

import React, { useEffect, useRef, useCallback } from 'react';

interface PrecisionDecodeProps {
  text: string;
  className?: string;
  triggerOnHover?: boolean;
  triggerOnMount?: boolean;
  duration?: number;
  chars?: string;
}

const DEFAULT_CHARS = '0123456789ABCDEF!@#$%&*<>[]{}';

export function PrecisionDecode({
  text,
  className = '',
  triggerOnHover = true,
  triggerOnMount = true,
  duration = 550,
  chars = DEFAULT_CHARS,
}: PrecisionDecodeProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number>(0);
  const isReducedMotion = useRef<boolean>(false);

  useEffect(() => {
    isReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const triggerDecode = useCallback(() => {
    const el = spanRef.current;
    if (!el) return;
    if (isReducedMotion.current) {
      el.textContent = text;
      return;
    }

    cancelAnimationFrame(rafRef.current);
    const start = performance.now();

    const frame = (now: number) => {
      const node = spanRef.current;
      if (!node) return;
      const progress = Math.min(1, (now - start) / duration);
      const locked = Math.floor(progress * text.length);
      let next = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ' || text[i] === '·' || text[i] === '/' || text[i] === '-' || i < locked) {
          next += text[i];
        } else {
          next += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      node.textContent = next;
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        node.textContent = text;
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [text, duration, chars]);

  useEffect(() => {
    if (triggerOnMount) {
      triggerDecode();
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [triggerOnMount, triggerDecode]);

  return (
    <span
      ref={spanRef}
      onMouseEnter={triggerOnHover ? triggerDecode : undefined}
      className={`inline-block font-mono select-none cursor-default ${className}`}
      aria-label={text}
    >
      {text}
    </span>
  );
}
