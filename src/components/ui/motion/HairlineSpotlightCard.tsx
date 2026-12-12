'use client';

import React, { useRef } from 'react';

interface HairlineSpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  spotlightRadius?: number;
  onClick?: () => void;
}

export function HairlineSpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(59, 130, 246, 0.15)',
  spotlightRadius = 260,
  onClick,
}: HairlineSpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  React.useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !ref.current) return;
    coordsRef.current.x = e.clientX;
    coordsRef.current.y = e.clientY;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spotlight-x', `${coordsRef.current.x - rect.left}px`);
      el.style.setProperty('--spotlight-y', `${coordsRef.current.y - rect.top}px`);
    });
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-xl border border-black/10 dark:border-white/10 bg-theme-surface/70 backdrop-blur-md transition-colors ${className}`}
      style={{
        // Radial gradient spotlight on card border and surface
        backgroundImage: `radial-gradient(${spotlightRadius}px circle at var(--spotlight-x, -999px) var(--spotlight-y, -999px), ${spotlightColor}, transparent 80%)`,
      }}
    >
      {/* Background glow sheen */}
      <div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(${spotlightRadius * 0.8}px circle at var(--spotlight-x, -999px) var(--spotlight-y, -999px), ${spotlightColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
