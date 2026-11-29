"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { userData } from "@/lib/data";
import {
  Brain,
  Layers,
  Smartphone,
  Database,
  Cpu,
  CheckCircle2,
  Compass,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { SiblingDimContainer, SiblingDimItem } from "@/components/ui/motion";

export function TechStack() {
  const categoryIcons: Record<string, React.ElementType> = {
    "ai-rag": Brain,
    "fullstack-web": Layers,
    "mobile-realtime": Smartphone,
    "cloud-databases": Database,
  };

  const mobileTabLabels: Record<string, string> = {
    "ai-rag": "AI & RAG",
    "fullstack-web": "Full Stack",
    "mobile-realtime": "Mobile",
    "cloud-databases": "Cloud & DB",
  };

  const categories = userData.about.skill_categories;
  const [activeCategoryId, setActiveCategoryId] = useState<string>(categories[0]?.id || "ai-rag");
  const activeMobileCategory =
    categories.find((c) => c.id === activeCategoryId) || categories[0];
  const ActiveMobileIcon = categoryIcons[activeMobileCategory.id] || Cpu;

  return (
    <section id="skills" className="w-full py-14 sm:py-24 px-4 sm:px-6 md:px-8 bg-theme-base text-theme-primary relative z-10 border-t border-theme-border transition-colors duration-300 max-w-full overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-start sm:items-center text-left sm:text-center mb-6 sm:mb-16">
          <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-mono uppercase tracking-widest text-theme-accent mb-2 sm:mb-3 font-medium">
            <Compass size={12} className="flex-shrink-0" />
            <span>Technical Capabilities &amp; Stack</span>
          </div>

          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black font-sans text-theme-primary tracking-tight mb-2 sm:mb-4 break-words">
            Full Stack &amp; Modern AI Engineering
          </h2>

          <p className="max-w-2xl text-xs sm:text-sm md:text-base text-theme-secondary font-light leading-relaxed sm:px-2">
            Combining 3+ years of full-stack web and mobile engineering with production-grade AI systems, AWS Bedrock integrations, and high-performance vector search pipelines.
          </p>
        </div>

        {/* Mobile Tabbed Domain Explorer (< md) — Frameless editorial tabs + clean structured rows (Zero boxes) */}
        <div className="md:hidden flex flex-col gap-5">
          {/* Clean Full-Width Underline Domain Selector Tabs */}
          <div
            role="tablist"
            aria-label="Skill categories"
            className="grid grid-cols-4 border-b border-theme-border"
          >
            {categories.map((cat) => {
              const isSelected = cat.id === activeMobileCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategoryId(cat.id)}
                  className={`pb-2.5 px-1 text-[11px] font-mono text-center whitespace-nowrap min-h-[42px] border-b-2 transition-colors cursor-pointer ${
                    isSelected
                      ? "border-theme-accent text-theme-primary font-semibold"
                      : "border-transparent text-theme-muted hover:text-theme-primary"
                  }`}
                >
                  {mobileTabLabels[cat.id] || cat.title.split(" ")[0]}
                </button>
              );
            })}
          </div>

          {/* Animated Open-Typography Domain Content (Zero Card Box) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMobileCategory.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="flex flex-col gap-3.5"
            >
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-mono uppercase tracking-widest text-theme-accent font-medium">
                  {activeMobileCategory.subtitle}
                </span>
                <div className="flex items-center gap-2">
                  <ActiveMobileIcon size={16} className="text-theme-accent flex-shrink-0" />
                  <h3 className="text-base font-bold font-sans text-theme-primary tracking-tight">
                    {activeMobileCategory.title}
                  </h3>
                </div>
                <p className="text-xs text-theme-secondary font-light leading-relaxed mt-0.5">
                  {activeMobileCategory.description}
                </p>
              </div>

              <div className="divide-y divide-theme-border/45 border-t border-b border-theme-border/45">
                {activeMobileCategory.skills.map((skill, idx) => (
                  <div
                    key={skill.name}
                    className="py-2.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <CheckCircle2 size={13} className="text-theme-accent flex-shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="text-xs font-mono font-semibold text-theme-primary block">
                          {skill.name}
                        </span>
                        {skill.highlight && (
                          <span className="text-[11px] font-mono text-theme-muted block mt-0.5 leading-snug">
                            {skill.highlight}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-theme-muted/60 tabular-nums flex-shrink-0 pt-0.5">
                      0{idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Desktop Capability Cards Grid with Sibling Dim Focus & 60fps Spotlight (md+) */}
        <SiblingDimContainer className="hidden md:grid md:grid-cols-2 gap-6 lg:gap-8">
          {categories.map((cat) => {
            const Icon = categoryIcons[cat.id] || Cpu;

            return (
              <SiblingDimItem key={cat.id} id={cat.id} className="h-full">
                <SpotlightCard
                  className="group flex flex-col justify-between h-full p-5 sm:p-7 md:p-8 rounded-2xl border border-theme-border bg-theme-surface/90 backdrop-blur-xl hover:border-theme-accent transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  <div>
                    {/* Card Header */}
                    <div className="flex items-start justify-between mb-4 gap-3">
                      <div className="min-w-0">
                        <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-theme-accent font-semibold block mb-1">
                          {cat.subtitle}
                        </span>
                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold font-sans text-theme-primary tracking-tight break-words">
                          {cat.title}
                        </h3>
                      </div>

                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-theme-border bg-theme-surface-elevated flex items-center justify-center text-theme-accent group-hover:scale-105 group-hover:border-theme-accent group-hover:bg-theme-accent-subtle transition-all flex-shrink-0">
                        <Icon size={20} />
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-theme-secondary font-light leading-relaxed mb-5 sm:mb-6">
                      {cat.description}
                    </p>

                    {/* Skills Grid */}
                    <div className="flex flex-col gap-2 sm:gap-2.5 mb-5 sm:mb-6">
                      {cat.skills.map((skill) => (
                        <div
                          key={skill.name}
                          className="flex flex-col sm:flex-row sm:items-center justify-between p-2.5 sm:p-3 rounded-xl border border-theme-border/60 bg-theme-surface-elevated/60 hover:bg-theme-hover hover:border-theme-border transition-colors gap-1 sm:gap-3"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 size={14} className="text-theme-accent flex-shrink-0" />
                            <span className="text-xs font-semibold text-theme-primary font-mono truncate">
                              {skill.name}
                            </span>
                          </div>

                          {skill.highlight && (
                            <span className="text-[10px] sm:text-[11px] font-mono text-theme-muted sm:text-right pl-6 sm:pl-0 break-words">
                              {skill.highlight}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer Tag */}
                  <div className="pt-3.5 sm:pt-4 border-t border-theme-border flex items-center justify-between text-[11px] sm:text-xs font-mono text-theme-muted">
                    <span>{cat.skills.length} Core Areas</span>
                    <span className="text-theme-accent font-medium">Production Experience</span>
                  </div>
                </SpotlightCard>
              </SiblingDimItem>
            );
          })}
        </SiblingDimContainer>

        {/* Bottom Metrics Bar (Desktop/Tablet) */}
        <div className="hidden sm:grid mt-10 sm:mt-12 p-4 sm:p-6 rounded-2xl border border-theme-border bg-theme-surface/70 backdrop-blur-md grid-cols-3 gap-5 sm:gap-6 text-center shadow-xs">
          <div className="flex flex-col items-center">
            <span className="text-lg xs:text-xl sm:text-2xl md:text-3xl font-black mb-1 text-theme-primary break-words font-mono">
              3+ Years
            </span>
            <span className="text-[11px] sm:text-xs font-mono text-theme-muted">Production Engineering Experience</span>
          </div>

          <div className="flex flex-col items-center sm:border-x sm:border-theme-border">
            <span className="text-lg xs:text-xl sm:text-2xl md:text-3xl font-black mb-1 text-theme-accent break-words font-mono">
              Full Stack &amp; Applied AI
            </span>
            <span className="text-[11px] sm:text-xs font-mono text-theme-muted">Video Automation, Copilot SDKs &amp; RAG</span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-lg xs:text-xl sm:text-2xl md:text-3xl font-black mb-1 text-theme-primary break-words font-mono">
              Bhubaneswar, IN
            </span>
            <span className="text-[11px] sm:text-xs font-mono text-theme-muted">Software Engineer at NetTantra Technologies</span>
          </div>
        </div>
      </div>
    </section>
  );
}
