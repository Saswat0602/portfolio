"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Compass } from "lucide-react";
import { userData } from "@/lib/data";
import { getDomainMeta, getSkillIcon } from "../utils/skillCatalog";
import { InteractiveSkillToken } from "./InteractiveSkillToken";

interface HoveredSkillInfo {
  categoryId: string;
  name: string;
  highlight: string;
}

export function TechStack() {
  const categories = userData.about.skill_categories;
  const [hoveredSkill, setHoveredSkill] = useState<HoveredSkillInfo | null>(null);
  const rafRef = useRef<number>(0);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handleBandPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch") return;
      const auroraEl = e.currentTarget.querySelector<HTMLElement>("[data-aurora='true']");
      if (!auroraEl) return;
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const rect = auroraEl.getBoundingClientRect();
        auroraEl.style.setProperty("--band-x", `${pointerRef.current.x - rect.left}px`);
        auroraEl.style.setProperty("--band-y", `${pointerRef.current.y - rect.top}px`);
      });
    },
    []
  );

  return (
    <section
      id="skills"
      className="w-full py-14 sm:py-24 px-4 sm:px-6 md:px-8 bg-theme-base text-theme-primary relative z-10 border-t border-theme-border transition-colors duration-300 max-w-full overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Open Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-mono uppercase tracking-widest text-theme-accent mb-2 font-medium">
              <Compass size={12} className="flex-shrink-0" />
              <span>Technical Capabilities &amp; Stack</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black font-sans text-theme-primary tracking-tight">
              Full Stack &amp; Modern AI Engineering
            </h2>
          </div>

          <p className="max-w-md text-xs sm:text-sm text-theme-secondary font-light leading-relaxed">
            Move across any domain or capability to inspect production systems — zero borders, zero clicks.
          </p>
        </div>

        {/* Pure Borderless Depth-of-Field Domain Bands */}
        <div className="group/matrix flex flex-col gap-3 sm:gap-4">
          {categories.map((cat, catIdx) => {
            const meta = getDomainMeta(cat.id, catIdx);
            const DomainIcon = meta.icon;
            const activeProof =
              hoveredSkill?.categoryId === cat.id ? hoveredSkill : null;

            return (
              <div
                key={cat.id}
                onPointerMove={handleBandPointerMove}
                onMouseLeave={() => {
                  setHoveredSkill((prev) =>
                    prev?.categoryId === cat.id ? null : prev
                  );
                }}
                className="group/band relative py-6 sm:py-7 px-3 sm:px-5 rounded-3xl grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center overflow-hidden transition-opacity duration-250 group-hover/matrix:opacity-40 hover:!opacity-100 focus-within:!opacity-100"
              >
                {/* 2D Cursor-Tracking Dual-Tone Aurora Field (Soft Feathered Edges, Zero Borders) */}
                <div
                  data-aurora="true"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover/band:opacity-100 transition-opacity duration-300"
                  style={{
                    background:
                      "radial-gradient(520px circle at var(--band-x, 50%) var(--band-y, 50%), rgba(56, 189, 248, 0.14), rgba(99, 102, 241, 0.05) 42%, transparent 72%)",
                  }}
                />

                {/* Oversized Parallax Ghost Index Watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -bottom-3 right-4 sm:right-8 text-6xl sm:text-8xl font-black font-sans tracking-tighter text-theme-primary opacity-[0.035] transition-[transform,opacity,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/band:opacity-[0.11] group-hover/band:text-theme-accent group-hover/band:-translate-x-4 group-hover/band:-translate-y-1 group-hover/band:scale-105"
                >
                  {meta.indexLabel}
                </span>

                {/* Left: Domain Signature with Floating Icon Aura */}
                <div className="lg:col-span-4 relative z-10 flex items-start gap-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/band:translate-x-1.5">
                  <span className="text-xs font-mono font-bold text-theme-accent/80 tabular-nums pt-1">
                    {meta.indexLabel}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="relative inline-flex items-center justify-center flex-shrink-0">
                        <span
                          aria-hidden="true"
                          style={{
                            background:
                              "radial-gradient(circle, var(--color-accent-subtle) 0%, transparent 72%)",
                          }}
                          className="absolute -inset-2.5 rounded-full opacity-0 scale-50 group-hover/band:opacity-100 group-hover/band:scale-125 transition-[transform,opacity] duration-250"
                        />
                        <DomainIcon
                          size={16}
                          strokeWidth={1.9}
                          className="relative text-theme-accent transition-transform duration-300 group-hover/band:scale-115 group-hover/band:rotate-6"
                        />
                      </span>

                      <h3 className="text-base sm:text-lg font-bold font-sans text-theme-primary tracking-tight group-hover/band:text-theme-accent transition-colors duration-200">
                        {meta.shortLabel}
                      </h3>
                    </div>

                    {/* Live Single-Line Proof Readout */}
                    <p
                      className={`mt-1.5 text-[11px] sm:text-xs font-mono leading-snug min-h-[18px] transition-colors duration-200 ${
                        activeProof ? "text-theme-accent" : "text-theme-muted"
                      }`}
                    >
                      {activeProof
                        ? `↳ ${activeProof.highlight}`
                        : cat.subtitle}
                    </p>
                  </div>
                </div>

                {/* Right: Open Kinetic Stream of Magnetic Decoding Capabilities */}
                <div className="lg:col-span-8 relative z-10 group/stream flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2">
                  {cat.skills.map((skill) => {
                    const SkillIcon = getSkillIcon(skill.name);
                    const isFocused =
                      hoveredSkill?.categoryId === cat.id &&
                      hoveredSkill.name === skill.name;

                    return (
                      <InteractiveSkillToken
                        key={skill.name}
                        name={skill.name}
                        highlight={skill.highlight || cat.subtitle}
                        Icon={SkillIcon}
                        isFocused={isFocused}
                        onFocusSkill={() =>
                          setHoveredSkill({
                            categoryId: cat.id,
                            name: skill.name,
                            highlight: skill.highlight || cat.subtitle,
                          })
                        }
                        onBlurSkill={() =>
                          setHoveredSkill((prev) =>
                            prev?.categoryId === cat.id &&
                            prev.name === skill.name
                              ? null
                              : prev
                          )
                        }
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
