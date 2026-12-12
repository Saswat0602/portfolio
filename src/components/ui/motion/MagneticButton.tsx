'use client';

import React, { useRef, useCallback, useEffect } from 'react';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  radius?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.35,
  radius = 80,
}: MagneticButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const state = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });
  const isReducedMotion = useRef(false);

  useEffect(() => {
    isReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = state.current;
    return () => {
      if (s.raf) cancelAnimationFrame(s.raf);
    };
  }, []);

  const wake = useCallback(() => {
    if (state.current.raf || isReducedMotion.current) return;
    const step = () => {
      const s = state.current;
      s.x += (s.tx - s.x) * 0.18;
      s.y += (s.ty - s.y) * 0.18;

      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
      }

      if (Math.hypot(s.tx - s.x, s.ty - s.y) > 0.05) {
        s.raf = requestAnimationFrame(step);
      } else {
        s.raf = 0;
      }
    };
    state.current.raf = requestAnimationFrame(step);
  }, []);

  const onPointerEnter = () => {
    if (containerRef.current) {
      rectRef.current = containerRef.current.getBoundingClientRect();
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || isReducedMotion.current || !containerRef.current) return;
    const rect = rectRef.current ?? containerRef.current.getBoundingClientRect();
    rectRef.current = rect;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist < radius) {
      state.current.tx = dx * strength;
      state.current.ty = dy * strength;
      wake();
    }
  };

  const onPointerLeave = () => {
    rectRef.current = null;
    state.current.tx = 0;
    state.current.ty = 0;
    wake();
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}
