"use client";

import { motion } from "framer-motion";
import { ArrowRight, MapPin, Layers, Cpu, Mail, Compass, Workflow, Smartphone, FileText } from "lucide-react";
import { userData } from "@/lib/data";
import { CoordinateInkButton } from "@/components/ui/CoordinateInkButton";
import {
  PrecisionDecode,
  MagneticButton,
} from "@/components/ui/motion";

import { useRef, useCallback } from "react";
import { useCompanionReaction } from "@/features/companion/context/CompanionReactionContext";
import { ElasticHeroName } from "./ElasticHeroName";

export function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { notifyHover, notifyAction } = useCompanionReaction();

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    heroRef.current.style.setProperty("--hero-x", `${x}px`);
    heroRef.current.style.setProperty("--hero-y", `${y}px`);
  }, []);

  const coreCompetencies = [
    { label: "Full Stack (Next.js 15 / React 19 / Node)", icon: Layers },
    { label: "Mobile Applications (React Native)", icon: Smartphone },
    { label: "Agent & AI Integration (GenAI)", icon: Workflow },
    { label: "AWS Bedrock & Enterprise RAG", icon: Cpu },
  ];



  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      className="relative w-full min-h-0 sm:min-h-[88vh] flex flex-col items-start sm:items-center justify-start sm:justify-center overflow-hidden px-5 sm:px-6 md:px-8 pt-6 pb-8 sm:pt-12 sm:pb-16 bg-theme-base text-theme-primary transition-colors duration-300 max-w-full"
    >
      {/* Dynamic Background: Blueprint Grid & Ambient Vignette */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Glow ambient */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] md:w-[1000px] h-[400px] bg-theme-accent/10 blur-[150px] rounded-full transition-colors duration-500" />
        <div className="absolute top-1/3 left-1/3 w-[500px] h-[300px] bg-theme-accent/5 blur-[140px] rounded-full transition-colors duration-500" />

        {/* Interactive Pointer Radial Spotlight */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(600px circle at var(--hero-x, 50%) var(--hero-y, 40%), var(--color-accent-subtle), transparent 70%)",
          }}
        />

        {/* 24px Structural Hairlines with Smooth Radial Vignette Mask */}
        <div className="absolute inset-0 opacity-100 blueprint-grid-24" />

        {/* Gradient fade to bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-theme-base/50 to-theme-base" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-start sm:items-center text-left sm:text-center w-full">
        {/* Status & Focus Line */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="inline-flex flex-wrap items-center justify-start sm:justify-center gap-2 mb-4 sm:mb-7 max-w-full"
        >
          {/* Mobile crisp badge line with live status dot */}
          <div className="sm:hidden inline-flex items-center gap-2 px-3 py-1 rounded-full border border-theme-border/80 bg-theme-surface/60 text-[11px] font-mono text-theme-secondary max-w-[calc(100%-5.25rem)] truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
            <span className="truncate">SDE 1 @ NetTantra</span>
          </div>

          {/* Desktop open typographic eyebrow */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-theme-accent font-medium tracking-wider uppercase">
            <Compass size={12} className="flex-shrink-0" />
            <PrecisionDecode text="Full-Stack & Applied AI" duration={600} />
          </div>
          <span className="text-theme-muted hidden sm:inline">·</span>
          <div className="hidden sm:flex items-center gap-1 text-xs font-mono text-theme-secondary">
            <span>3+ YOE · SDE 1</span>
          </div>
          <span className="text-theme-muted hidden sm:inline">·</span>
          <div className="hidden sm:flex items-center gap-1 text-xs font-mono text-theme-muted">
            <MapPin size={12} className="text-theme-accent flex-shrink-0" />
            <span>Bhubaneswar, India</span>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
          className="mb-3.5 sm:mb-6 w-full sm:px-2"
        >
          {/* Mobile: Bold monumental left-aligned editorial display headline */}
          <h1 className="sm:hidden text-[38px] xs:text-[43px] font-black font-sans tracking-tight leading-[1.03] text-theme-primary text-left">
            Engineering scalable{" "}
            <span className="text-theme-accent">full-stack</span>{" "}
            systems &amp; AI agents.
          </h1>

          {/* Desktop/Tablet: Interactive Elastic Canvas Typography */}
          <div className="hidden sm:block">
            <ElasticHeroName
              name={userData.name}
              onRippleClick={() => notifyAction("hearts", "WHOA—WOBBLY TYPOGRAPHY!!")}
            />
            <div className="text-lg md:text-xl font-mono font-medium tracking-tight text-theme-accent mt-2 leading-snug">
              <PrecisionDecode text="Full-Stack Systems • Mobile Applications • Agent & AI Integration • GenAI & RAG" duration={750} />
            </div>
          </div>
        </motion.div>

        {/* Introduction Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14, ease: "easeOut" }}
          className="max-w-md sm:max-w-3xl text-sm sm:text-base md:text-lg text-theme-secondary mb-6 sm:mb-10 leading-relaxed font-sans font-light sm:px-2 text-left sm:text-center"
        >
          <span className="sm:hidden">
            I&apos;m <strong className="text-theme-primary font-semibold">Saswat Ranjan</strong>. I build with Next.js and React Native, plus video automation pipelines and production RAG workflows.
          </span>
          <span className="hidden sm:inline">
            Software Engineer (SDE 1) at NetTantra Technologies with 3+ years of production experience shipping high-throughput web apps, cross-platform mobile applications, automated video generation pipelines, and agentic AI integrations.
          </span>
        </motion.p>

        {/* Core Competencies Badges — desktop/tablet */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="hidden sm:flex flex-wrap items-center justify-center gap-2.5 mb-10 max-w-3xl"
        >
          {coreCompetencies.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-theme-border bg-theme-surface/80 backdrop-blur-md text-xs text-theme-secondary shadow-xs hover:border-theme-accent hover:text-theme-primary transition-all duration-200 font-mono"
            >
              <Icon size={13} className="text-theme-accent flex-shrink-0" />
              <span>{label}</span>
            </div>
          ))}
        </motion.div>

        {/* Mobile Call to Actions: Full-width Primary + 2-column Secondary row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
          className="sm:hidden grid grid-cols-2 gap-2.5 w-full mb-7"
        >
          <CoordinateInkButton
            href="/projects"
            label="Explore Work"
            variant="primary"
            size="md"
            rounded="xl"
            icon={<ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />}
            className="col-span-2 w-full min-h-[46px] font-semibold"
          />

          <CoordinateInkButton
            href="#contact"
            onClick={() => notifyAction("backflip", "Incoming message! Doing a celebratory flip!")}
            label="Direct Contact"
            variant="secondary"
            size="sm"
            rounded="xl"
            icon={<Mail size={14} />}
            iconPosition="left"
            className="w-full min-h-[44px]"
          />

          <CoordinateInkButton
            href="/saswat_ranjan_mohanty.pdf"
            target="_blank"
            rel="noopener noreferrer"
            label="Resume [PDF]"
            variant="secondary"
            size="sm"
            rounded="xl"
            icon={<FileText size={14} className="text-theme-accent" />}
            iconPosition="left"
            className="w-full min-h-[44px] font-mono"
          />
        </motion.div>

        {/* Mobile Unified 2x2 Hairline Capability Matrix + Bottom Meta */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
          className="sm:hidden w-full"
        >
          <div className="w-full rounded-2xl border border-theme-border/80 bg-theme-surface/40 backdrop-blur-sm grid grid-cols-2 overflow-hidden">
            <div className="p-3.5 border-r border-b border-theme-border/60">
              <Layers size={15} className="text-theme-accent mb-2" />
              <div className="text-xs font-bold text-theme-primary font-sans">Full stack</div>
              <div className="text-[11px] font-mono text-theme-muted mt-0.5 leading-snug">
                Next.js 15, React 19, Node
              </div>
            </div>

            <div className="p-3.5 border-b border-theme-border/60">
              <Smartphone size={15} className="text-theme-accent mb-2" />
              <div className="text-xs font-bold text-theme-primary font-sans">Mobile apps</div>
              <div className="text-[11px] font-mono text-theme-muted mt-0.5 leading-snug">
                React Native
              </div>
            </div>

            <div className="p-3.5 border-r border-theme-border/60">
              <Workflow size={15} className="text-theme-accent mb-2" />
              <div className="text-xs font-bold text-theme-primary font-sans">AI agents</div>
              <div className="text-[11px] font-mono text-theme-muted mt-0.5 leading-snug">
                GenAI integration
              </div>
            </div>

            <div className="p-3.5">
              <Cpu size={15} className="text-theme-accent mb-2" />
              <div className="text-xs font-bold text-theme-primary font-sans">Enterprise RAG</div>
              <div className="text-[11px] font-mono text-theme-muted mt-0.5 leading-snug">
                AWS Bedrock
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-theme-muted">
            <span>3+ years in production</span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={11} className="text-theme-accent flex-shrink-0" />
              <span>Bhubaneswar, India</span>
            </span>
          </div>
        </motion.div>

        {/* Desktop Call to Actions — Centered Magnetic Row (sm+) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease: "easeOut" }}
          className="hidden sm:flex flex-row items-center justify-center gap-4 mb-8 w-auto"
        >
          <MagneticButton strength={0.25} radius={90} className="w-fit">
            <CoordinateInkButton
              href="/projects"
              onMouseEnter={() => notifyHover("projects", "Let's inspect the shipped systems!")}
              onMouseLeave={() => notifyHover(null)}
              label="Explore Work"
              variant="primary"
              size="md"
              rounded="xl"
              icon={<ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />}
              className="min-h-[44px]"
            />
          </MagneticButton>

          <MagneticButton strength={0.25} radius={90} className="w-fit">
            <CoordinateInkButton
              href="#contact"
              onMouseEnter={() => notifyHover("hire", "YES! Let's build something awesome together!")}
              onMouseLeave={() => notifyHover(null)}
              onClick={() => notifyAction("backflip", "Incoming message! Doing a celebratory flip!")}
              label="Direct Contact"
              variant="secondary"
              size="md"
              rounded="xl"
              icon={<Mail size={15} />}
              iconPosition="left"
              className="min-h-[44px]"
            />
          </MagneticButton>

          <MagneticButton strength={0.25} radius={90} className="w-fit">
            <CoordinateInkButton
              href="/saswat_ranjan_mohanty.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => notifyHover("resume", "Clean engineering track record. Zero fluff.")}
              onMouseLeave={() => notifyHover(null)}
              label="Resume [PDF]"
              variant="accent"
              size="md"
              rounded="xl"
              icon={<FileText size={14} className="text-theme-accent" />}
              iconPosition="left"
              className="font-mono min-h-[44px]"
            />
          </MagneticButton>
        </motion.div>
      </div>
    </section>
  );
}
