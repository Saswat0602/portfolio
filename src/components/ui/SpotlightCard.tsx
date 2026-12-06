"use client";

import React, { useRef, useCallback, useEffect } from "react";

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  as?: "div" | "article" | "section";
}

export function SpotlightCard({
  children,
  className = "",
  spotlightColor,
  as: Component = "div",
  onPointerMove,
  style,
  ...props
}: SpotlightCardProps) {
  const divRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const updateCoordinates = useCallback((clientX: number, clientY: number) => {
    if (!divRef.current) return;
    coordsRef.current.x = clientX;
    coordsRef.current.y = clientY;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = divRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mouse-x", `${coordsRef.current.x - rect.left}px`);
      el.style.setProperty("--mouse-y", `${coordsRef.current.y - rect.top}px`);
    });
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "touch") {
        updateCoordinates(e.clientX, e.clientY);
      }
      onPointerMove?.(e);
    },
    [onPointerMove, updateCoordinates]
  );

  const Tag = Component as React.ElementType;

  return (
    <Tag
      ref={divRef}
      {...props}
      onPointerMove={handlePointerMove}
      className={`spotlight-card ${className}`}
      style={
        spotlightColor
          ? ({ ...style, "--color-accent-glow": spotlightColor } as React.CSSProperties)
          : style
      }
    >
      {children}
    </Tag>
  );
}
