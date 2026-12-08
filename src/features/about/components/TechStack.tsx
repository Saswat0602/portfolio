"use client";

import { useCallback, useRef, useState } from "react";
import { Compass } from "lucide-react";
import { userData } from "@/lib/data";
import { getDomainMeta, getSkillIcon } from "../utils/skillCatalog";

interface HoveredSkillInfo {
  categoryId: string;
  name: string;
  highlight: string;
}

export function TechStack() {
  const categories = userData.about.skill_categories;
  const [hoveredSkill, setHoveredSkill] = useState<HoveredSkillInfo | null>(null);
  const rafRef = useRef<number>(0);

  const handleBandPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch") return;
      const target = e.currentTarget;
      const clientX = e.clientX;
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const rect = target.getBoundingClientRect();
        target.style.setProperty("--band-x", `${clientX - rect.left}px`);
      });
    },
    []
  );

  return (
    <section
      id="skills"
      className="w-full py-12 sm:py-20 px-4 sm:px-6 md:px-8 bg-theme-base text-theme-primary relative z-10 border-t border-theme-border transition-colors duration-300 max-w-full overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Open Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-12">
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
            Hover across any capability to inspect production usage — zero tabs, zero clutter.
          </p>
        </div>

        {/* Box-Free Interactive Architectural Bands (Zero Cards, Zero Pill Borders) */}
        <div className="divide-y divide-theme-border/60 border-y border-theme-border/70">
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
                className="group/band relative py-5 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start transition-colors"
              >
                {/* Open-Canvas Cursor Radial Light (Zero Box Borders) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover/band:opacity-100 transition-opacity duration-300"
                  style={{
                    background:
                      "radial-gradient(480px circle at var(--band-x, 50%) 50%, var(--color-accent-glow), transparent 72%)",
                  }}
                />

                {/* Left: Domain Signature */}
                <div className="lg:col-span-4 relative z-10 flex items-baseline gap-3">
                  <span className="text-xs font-mono font-bold text-theme-accent tabular-nums">
                    {meta.indexLabel}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <DomainIcon
                        size={15}
                        strokeWidth={1.9}
                        className="text-theme-accent flex-shrink-0"
                      />
                      <h3 className="text-base sm:text-lg font-bold font-sans text-theme-primary tracking-tight">
                        {meta.shortLabel}
                      </h3>
                    </div>

                    {/* Live Single-Line Proof Readout on Hover (Zero Layout Shift / Zero Blink) */}
                    <p
                      className={`mt-1 text-[11px] sm:text-xs font-mono leading-snug min-h-[18px] transition-colors duration-200 ${
                        activeProof ? "text-theme-accent" : "text-theme-muted"
                      }`}
                    >
                      {activeProof
                        ? `↳ ${activeProof.highlight}`
                        : cat.subtitle}
                    </p>
                  </div>
                </div>

                {/* Right: Open Kinetic Typographic Stream with CSS Sibling Dimming */}
                <div className="lg:col-span-8 relative z-10 group/stream flex flex-wrap items-center gap-x-5 sm:gap-x-7 gap-y-2.5 lg:pt-0.5">
                  {cat.skills.map((skill) => {
                    const SkillIcon = getSkillIcon(skill.name);
                    const isFocused =
                      hoveredSkill?.categoryId === cat.id &&
                      hoveredSkill.name === skill.name;

                    return (
                      <div
                        key={skill.name}
                        tabIndex={0}
                        onMouseEnter={() =>
                          setHoveredSkill({
                            categoryId: cat.id,
                            name: skill.name,
                            highlight: skill.highlight || cat.subtitle,
                          })
                        }
                        onFocus={() =>
                          setHoveredSkill({
                            categoryId: cat.id,
                            name: skill.name,
                            highlight: skill.highlight || cat.subtitle,
                          })
                        }
                        onBlur={() =>
                          setHoveredSkill((prev) =>
                            prev?.categoryId === cat.id && prev.name === skill.name
                              ? null
                              : prev
                          )
                        }
                        className={`group/skill relative inline-flex items-center gap-2 py-1 font-mono text-xs sm:text-[13px] font-medium cursor-default outline-none transition-all duration-200 group-hover/stream:opacity-35 hover:!opacity-100 focus-visible:!opacity-100 ${
                          isFocused
                            ? "text-theme-accent -translate-y-0.5"
                            : "text-theme-primary/90 hover:text-theme-accent hover:-translate-y-0.5"
                        }`}
                      >
                        <SkillIcon
                          size={14}
                          strokeWidth={1.9}
                          className="text-theme-accent flex-shrink-0 transition-transform duration-200 group-hover/skill:scale-110"
                          aria-hidden="true"
                        />
                        <span>{skill.name}</span>

                        {/* Kinetic Underline Trace */}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-theme-accent transition-transform duration-200 origin-left ${
                            isFocused
                              ? "scale-x-100"
                              : "scale-x-0 group-hover/skill:scale-x-100"
                          }`}
                        />
                      </div>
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
