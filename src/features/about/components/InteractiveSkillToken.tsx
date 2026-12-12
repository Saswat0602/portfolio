"use client";

import { useCallback, useEffect, useRef, type PointerEvent } from "react";
import type { LucideIcon } from "lucide-react";

const SCRAMBLE_CHARS = "0123456789ABCDEF<>/[]#*+";

interface InteractiveSkillTokenProps {
  name: string;
  highlight: string;
  Icon: LucideIcon;
  isFocused: boolean;
  onFocusSkill: () => void;
  onBlurSkill: () => void;
}

export function InteractiveSkillToken({
  name,
  highlight,
  Icon,
  isFocused,
  onFocusSkill,
  onBlurSkill,
}: InteractiveSkillTokenProps) {
  const tokenRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const decodeRafRef = useRef<number>(0);
  const magStateRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });
  const reducedMotionRef = useRef<boolean>(false);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const mag = magStateRef.current;
    return () => {
      cancelAnimationFrame(decodeRafRef.current);
      if (mag.raf) cancelAnimationFrame(mag.raf);
    };
  }, []);

  const triggerDecode = useCallback(() => {
    const node = labelRef.current;
    if (!node || reducedMotionRef.current) return;

    cancelAnimationFrame(decodeRafRef.current);
    const duration = 240;
    const start = performance.now();

    const frame = (now: number) => {
      const target = labelRef.current;
      if (!target) return;

      const progress = Math.min(1, (now - start) / duration);
      const locked = Math.floor(progress * name.length);
      let scrambled = "";

      for (let i = 0; i < name.length; i++) {
        const ch = name[i];
        if (
          ch === " " ||
          ch === "&" ||
          ch === "." ||
          ch === "/" ||
          ch === "-" ||
          i < locked
        ) {
          scrambled += ch;
        } else {
          scrambled +=
            SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }

      target.textContent = scrambled;
      if (progress < 1) {
        decodeRafRef.current = requestAnimationFrame(frame);
      } else {
        target.textContent = name;
      }
    };

    decodeRafRef.current = requestAnimationFrame(frame);
  }, [name]);

  const wakeMagnet = useCallback(() => {
    const s = magStateRef.current;
    if (s.raf || reducedMotionRef.current) return;

    const step = () => {
      s.x += (s.tx - s.x) * 0.24;
      s.y += (s.ty - s.y) * 0.24;

      if (tokenRef.current) {
        tokenRef.current.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
      }

      if (Math.hypot(s.tx - s.x, s.ty - s.y) > 0.05) {
        s.raf = requestAnimationFrame(step);
      } else {
        s.x = s.tx;
        s.y = s.ty;
        if (tokenRef.current) {
          tokenRef.current.style.transform =
            s.x === 0 && s.y === 0 ? "" : `translate3d(${s.x}px, ${s.y}px, 0)`;
        }
        s.raf = 0;
      }
    };

    s.raf = requestAnimationFrame(step);
  }, []);

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch" || reducedMotionRef.current || !tokenRef.current) {
        return;
      }
      const rect = rectRef.current ?? tokenRef.current.getBoundingClientRect();
      rectRef.current = rect;
      const relX =
        (e.clientX - (rect.left + rect.width * 0.5)) / Math.max(rect.width * 0.5, 1);
      const relY =
        (e.clientY - (rect.top + rect.height * 0.5)) / Math.max(rect.height * 0.5, 1);
      magStateRef.current.tx = Math.max(-1, Math.min(1, relX)) * 5;
      magStateRef.current.ty = Math.max(-1, Math.min(1, relY)) * 3;
      wakeMagnet();
    },
    [wakeMagnet]
  );

  const resetMagnet = useCallback(() => {
    rectRef.current = null;
    magStateRef.current.tx = 0;
    magStateRef.current.ty = 0;
    wakeMagnet();
  }, [wakeMagnet]);

  const handleEnter = useCallback(() => {
    if (tokenRef.current) {
      rectRef.current = tokenRef.current.getBoundingClientRect();
    }
    onFocusSkill();
    triggerDecode();
  }, [onFocusSkill, triggerDecode]);

  const handleLeave = useCallback(() => {
    resetMagnet();
    cancelAnimationFrame(decodeRafRef.current);
    if (labelRef.current) {
      labelRef.current.textContent = name;
    }
  }, [name, resetMagnet]);

  return (
    <div
      ref={tokenRef}
      tabIndex={0}
      title={highlight}
      onPointerMove={handlePointerMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={() => {
        resetMagnet();
        onBlurSkill();
      }}
      className={`group/skill relative inline-flex items-center gap-1.5 py-1.5 px-0.5 font-mono text-xs sm:text-[13px] font-medium cursor-default outline-none transition-[opacity,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/stream:opacity-30 hover:!opacity-100 focus-visible:!opacity-100 ${
        isFocused
          ? "text-theme-accent"
          : "text-theme-primary/90 hover:text-theme-accent"
      }`}
    >
      {/* Left Precision Reticle Bracket */}
      <span
        aria-hidden="true"
        className={`text-[11px] text-theme-accent/80 transition-[opacity,transform] duration-200 select-none ${
          isFocused
            ? "opacity-100 translate-x-0"
            : "opacity-0 translate-x-1.5 group-hover/skill:opacity-100 group-hover/skill:translate-x-0"
        }`}
      >
        [
      </span>

      <Icon
        size={14}
        strokeWidth={2}
        className={`text-theme-accent flex-shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isFocused
            ? "scale-125 -rotate-12"
            : "group-hover/skill:scale-125 group-hover/skill:-rotate-12"
        }`}
        aria-hidden="true"
      />

      <span ref={labelRef} aria-label={name}>
        {name}
      </span>

      {/* Right Precision Reticle Bracket */}
      <span
        aria-hidden="true"
        className={`text-[11px] text-theme-accent/80 transition-[opacity,transform] duration-200 select-none ${
          isFocused
            ? "opacity-100 translate-x-0"
            : "opacity-0 -translate-x-1.5 group-hover/skill:opacity-100 group-hover/skill:translate-x-0"
        }`}
      >
        ]
      </span>

      {/* Pure Radial Bloom Behind Active Skill (zero CSS blur filter cost) */}
      <span
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse at center, var(--color-accent-subtle) 0%, transparent 72%)",
        }}
        className={`pointer-events-none absolute -inset-x-3 -inset-y-1.5 rounded-full transition-opacity duration-200 ${
          isFocused
            ? "opacity-100"
            : "opacity-0 group-hover/skill:opacity-100"
        }`}
      />

      {/* Feathered Center-Outward Laser Shimmer */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-1 right-1 h-[1.5px] bg-gradient-to-r from-transparent via-theme-accent to-transparent transition-transform duration-300 origin-center ${
          isFocused
            ? "scale-x-100"
            : "scale-x-0 group-hover/skill:scale-x-100"
        }`}
      />
    </div>
  );
}
