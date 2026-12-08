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
  const decodeRafRef = useRef<number>(0);
  const magnetRafRef = useRef<number>(0);
  const magnetCoordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const reducedMotionRef = useRef<boolean>(false);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    return () => {
      cancelAnimationFrame(decodeRafRef.current);
      cancelAnimationFrame(magnetRafRef.current);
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

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch" || reducedMotionRef.current) return;
      magnetCoordsRef.current.x = e.clientX;
      magnetCoordsRef.current.y = e.clientY;
      if (magnetRafRef.current) return;

      magnetRafRef.current = requestAnimationFrame(() => {
        magnetRafRef.current = 0;
        const el = tokenRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const relX =
          (magnetCoordsRef.current.x - (rect.left + rect.width / 2)) /
          Math.max(rect.width * 0.5, 1);
        const relY =
          (magnetCoordsRef.current.y - (rect.top + rect.height / 2)) /
          Math.max(rect.height * 0.5, 1);
        el.style.setProperty("--mx", `${(relX * 5).toFixed(2)}px`);
        el.style.setProperty("--my", `${(relY * 3).toFixed(2)}px`);
      });
    },
    []
  );

  const resetMagnet = useCallback(() => {
    const el = tokenRef.current;
    if (el) {
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    }
  }, []);

  const handleEnter = useCallback(() => {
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
      style={{
        transform: "translate3d(var(--mx, 0px), var(--my, 0px), 0)",
      }}
      className={`group/skill relative inline-flex items-center gap-1.5 py-1.5 px-0.5 font-mono text-xs sm:text-[13px] font-medium cursor-default outline-none transition-[transform,opacity,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/stream:opacity-30 hover:!opacity-100 focus-visible:!opacity-100 ${
        isFocused
          ? "text-theme-accent"
          : "text-theme-primary/90 hover:text-theme-accent"
      }`}
    >
      {/* Left Precision Reticle Bracket */}
      <span
        aria-hidden="true"
        className={`text-[11px] text-theme-accent/80 transition-all duration-200 select-none ${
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
        className={`text-theme-accent flex-shrink-0 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isFocused
            ? "scale-125 -rotate-12 drop-shadow-[0_0_8px_var(--color-accent)]"
            : "group-hover/skill:scale-125 group-hover/skill:-rotate-12 group-hover/skill:drop-shadow-[0_0_8px_var(--color-accent)]"
        }`}
        aria-hidden="true"
      />

      <span ref={labelRef} aria-label={name}>
        {name}
      </span>

      {/* Right Precision Reticle Bracket */}
      <span
        aria-hidden="true"
        className={`text-[11px] text-theme-accent/80 transition-all duration-200 select-none ${
          isFocused
            ? "opacity-100 translate-x-0"
            : "opacity-0 -translate-x-1.5 group-hover/skill:opacity-100 group-hover/skill:translate-x-0"
        }`}
      >
        ]
      </span>

      {/* Soft Feathered Bloom Behind Active Skill */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-x-2 -inset-y-1 rounded-full bg-theme-accent/15 blur-md transition-opacity duration-250 ${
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
