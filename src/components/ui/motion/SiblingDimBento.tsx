'use client';

import React, { createContext, useContext, useState } from 'react';

interface SiblingDimContextValue {
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}

const SiblingDimContext = createContext<SiblingDimContextValue>({
  hoveredId: null,
  setHoveredId: () => {},
});

export function SiblingDimContainer({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <SiblingDimContext.Provider value={{ hoveredId, setHoveredId }}>
      <div
        className={className}
        onPointerLeave={() => setHoveredId(null)}
      >
        {children}
      </div>
    </SiblingDimContext.Provider>
  );
}

export function SiblingDimItem({
  id,
  children,
  className = '',
  dimOpacity = 0.45,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
  dimOpacity?: number;
}) {
  const { hoveredId, setHoveredId } = useContext(SiblingDimContext);
  const isDimmed = hoveredId !== null && hoveredId !== id;

  return (
    <div
      onPointerEnter={() => setHoveredId(id)}
      style={{
        opacity: isDimmed ? dimOpacity : 1,
      }}
      className={`transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${className}`}
    >
      {children}
    </div>
  );
}
