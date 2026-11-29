'use client';

import React, { useEffect, useRef, useState } from 'react';

interface OdometerDigitProps {
  digit: string;
  animate: boolean;
}

function OdometerDigit({ digit, animate }: OdometerDigitProps) {
  const numeric = Number(digit);
  if (Number.isNaN(numeric)) {
    return <span className="inline-block">{digit}</span>;
  }

  return (
    <span className="inline-block h-[1.18em] overflow-hidden align-top tabular-nums">
      <span
        className="flex flex-col will-change-transform transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ transform: animate ? `translate3d(0, -${numeric * 10}%, 0)` : 'translate3d(0, 0, 0)' }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="flex h-[1.18em] items-center justify-center">
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

interface OdometerCounterProps {
  value: string;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export function OdometerCounter({
  value,
  className = '',
  prefix = '',
  suffix = '',
}: OdometerCounterProps) {
  const [animate, setAnimate] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          // Slight delay to ensure layout is ready
          const timer = setTimeout(() => setAnimate(true), 60);
          return () => clearTimeout(timer);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const characters = value.split('');

  return (
    <span ref={containerRef} className={`inline-flex items-center font-mono select-none ${className}`}>
      {prefix && <span className="inline-block mr-0.5">{prefix}</span>}
      {characters.map((char, i) => (
        <OdometerDigit key={i} digit={char} animate={animate} />
      ))}
      {suffix && <span className="inline-block ml-0.5">{suffix}</span>}
    </span>
  );
}
