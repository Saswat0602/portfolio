"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ExternalLink,
  ArrowRight,
  Sparkles,
  Layers,
  Compass,
  Package,
  ChevronDown,
} from "lucide-react";
import { userData } from "@/lib/data";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { GitHubRepoBadge } from "./GitHubRepoBadge";
import { useCompanionReactionDispatch } from "@/features/companion/context/CompanionReactionContext";
import { CoordinateInkButton } from "@/components/ui/CoordinateInkButton";
import { SpecSheetFlipCard, HoverRollText } from "@/components/ui/motion";

const END_BUFFER_PX = 200;
const FEATURED_SLUGS = [
  "orbito",
  "ai-learning-platform",
  "oryn-ui",
  "shomes",
] as const;

export function WorkSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headerContentRef = useRef<HTMLDivElement>(null);

  const { notifyHover } = useCompanionReactionDispatch();
  const shouldReduceMotion = useReducedMotion();

  const projects = FEATURED_SLUGS.map((slug) =>
    userData.Projects.find((p) => p.slug === slug)
  ).filter((p): p is (typeof userData.Projects)[number] => Boolean(p));
  const [expandedMobileSlug, setExpandedMobileSlug] = useState<string>(
    projects[0]?.slug || ""
  );

  const [travelDistance, setTravelDistance] = useState(0);
  const [containerHeight, setContainerHeight] = useState<number | null>(null);
  const [containerLeft, setContainerLeft] = useState(32);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const totalScroll = travelDistance > 0 ? travelDistance + END_BUFFER_PX : 0;
  const endProgressRatio = totalScroll > 0 ? travelDistance / totalScroll : 1;

  const horizontalX = useTransform(
    scrollYProgress,
    [0, endProgressRatio, 1],
    [0, -travelDistance, -travelDistance]
  );

  useEffect(() => {
    const calculateDimensions = () => {
      if (!trackRef.current || !viewportRef.current) return;

      let leftOffset = 32;
      if (headerContentRef.current) {
        const rect = headerContentRef.current.getBoundingClientRect();
        if (rect.left > 0) {
          leftOffset = Math.round(rect.left);
        }
      }
      setContainerLeft(leftOffset);

      const trackWidth = trackRef.current.scrollWidth;
      const viewportWidth = viewportRef.current.clientWidth;
      const viewportHeight = window.innerHeight;

      const distance = Math.max(0, trackWidth - viewportWidth);
      const total = distance > 0 ? distance + END_BUFFER_PX : 0;

      setTravelDistance(distance);
      setContainerHeight(total > 0 ? viewportHeight + total : null);
    };

    calculateDimensions();

    const resizeObserver = new ResizeObserver(calculateDimensions);
    if (trackRef.current) resizeObserver.observe(trackRef.current);
    if (viewportRef.current) resizeObserver.observe(viewportRef.current);
    if (headerContentRef.current) resizeObserver.observe(headerContentRef.current);

    window.addEventListener("resize", calculateDimensions);

    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(calculateDimensions).catch(() => {});
    }

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", calculateDimensions);
    };
  }, [projects.length]);

  const sidePadding =
    containerLeft > 24
      ? `${containerLeft}px`
      : "max(1.5rem, calc((100vw - 80rem) / 2 + 2rem))";

  return (
    <section
      id="projects"
      className="relative w-full border-t border-theme-border bg-theme-base text-theme-primary transition-colors duration-300"
    >
      {/* Desktop & Tablet Landscape: Native CSS sticky scroll + Framer Motion horizontal track */}
      <div className="hidden md:block">
        <div
          ref={containerRef}
          style={{ height: containerHeight ? `${containerHeight}px` : "280vh" }}
          className="relative"
        >
          <div
            ref={viewportRef}
            className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-20 pb-8"
          >
            {/* Section Header */}
            <div className="w-full max-w-7xl mx-auto px-6 lg:px-8 shrink-0">
              <div ref={headerContentRef}>
                <div className="flex items-center gap-2 text-xs font-mono tracking-wider text-theme-accent uppercase mb-1.5 font-medium">
                  <Compass size={13} className="flex-shrink-0" />
                  <span>Selected Architectural Systems</span>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-3xl lg:text-5xl font-black font-sans tracking-tight text-theme-primary">
                      Selected{" "}
                      <span className="text-theme-accent">Production Systems</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-theme-secondary mt-1 font-light max-w-xl">
                      Scroll vertically to inspect live architecture, multi-modal avatar pipelines, and agentic copilots.
                    </p>
                  </div>

                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-theme-border bg-theme-surface hover:bg-theme-hover hover:border-theme-accent text-xs font-mono text-theme-primary transition-colors group shadow-xs shrink-0"
                  >
                    <HoverRollText text={`Browse All (${userData.Projects.length})`} />
                    <ArrowRight
                      size={13}
                      className="group-hover:translate-x-0.5 transition-transform text-theme-accent"
                    />
                  </Link>
                </div>
              </div>
            </div>

            {/* Horizontal Reel Track */}
            <div className="w-full my-auto py-2">
              <motion.div
                ref={trackRef}
                style={{
                  x: shouldReduceMotion ? 0 : horizontalX,
                  paddingLeft: sidePadding,
                  paddingRight: sidePadding,
                }}
                className="flex gap-7 w-max items-stretch will-change-transform"
              >
                {projects.map((project, index) => (
                  <SpecSheetFlipCard
                    key={project.slug || project.project_name}
                    className="flex-shrink-0 w-[76vw] max-w-[820px] h-[54vh] min-h-[410px] max-h-[490px]"
                    flipButtonLabel="Specs"
                    front={
                      <SpotlightCard
                        as="article"
                        onMouseEnter={() =>
                          notifyHover(
                            "projects",
                            project.metrics ||
                              `Inspecting ${project.project_name.split(" — ")[0]}!`
                          )
                        }
                        onMouseLeave={() => notifyHover(null)}
                        className="relative w-full h-full rounded-2xl overflow-hidden border border-theme-border bg-theme-surface group flex flex-col justify-between p-6 lg:p-7 shadow-lg transition-colors duration-300 hover:border-theme-accent"
                      >
                        {/* Top Metadata Strip (Clear of Specs flip toggle at top-right) */}
                        <div className="flex items-center justify-between border-b border-theme-border/60 pb-3.5 pr-20">
                          <div className="flex items-center gap-2.5">
                            <span className="text-xs font-mono font-bold text-theme-accent bg-theme-accent-subtle px-2.5 py-1 rounded-md border border-theme-border">
                              0{index + 1}
                            </span>
                            <span className="text-[11px] font-mono uppercase tracking-wider text-theme-muted">
                              {project.category}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {project.code_link && (
                              <GitHubRepoBadge repoUrl={project.code_link} />
                            )}
                            {project.npm_link && (
                              <a
                                href={project.npm_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all text-xs font-mono"
                                title="View on npm"
                              >
                                <Package size={11} />
                                <span>npm</span>
                              </a>
                            )}
                            {project.demo_link && (
                              <a
                                href={project.demo_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-theme-border bg-theme-accent-subtle text-theme-accent hover:brightness-125 transition-all text-xs font-mono"
                              >
                                <ExternalLink size={11} />
                                <span>Demo</span>
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Two-Column Showcase: Specs + Framed Real Product Visual */}
                        <div className="grid grid-cols-12 gap-6 my-auto items-center py-2">
                          <div className="col-span-5 flex flex-col justify-center min-w-0">
                            {project.metrics && (
                              <div className="inline-flex max-w-full items-center gap-1.5 px-2.5 py-1 rounded-md bg-theme-accent-subtle border border-theme-border text-[10.5px] font-mono text-theme-accent mb-2.5 font-medium w-fit">
                                <Sparkles size={10} className="flex-shrink-0" />
                                <span className="truncate">{project.metrics}</span>
                              </div>
                            )}

                            <h3 className="text-xl lg:text-2xl font-bold font-sans text-theme-primary mb-2 leading-tight group-hover:text-theme-accent transition-colors break-words">
                              {project.project_name}
                            </h3>

                            <p className="text-xs lg:text-[13px] text-theme-secondary mb-4 line-clamp-3 leading-relaxed font-light">
                              {project.description}
                            </p>

                            <div className="flex flex-wrap gap-1.5">
                              {project.technologies.slice(0, 4).map((tech) => (
                                <span
                                  key={tech}
                                  className="px-2 py-0.5 text-[10.5px] font-mono rounded-md bg-theme-surface-elevated border border-theme-border text-theme-secondary"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="col-span-7 h-[230px] lg:h-[260px] rounded-xl bg-theme-base border border-theme-border/80 overflow-hidden relative group/img shadow-inner">
                            <Image
                              src={project.image}
                              alt={project.project_name}
                              fill
                              sizes="(max-width: 1280px) 45vw, 480px"
                              className="object-cover object-top group-hover/img:scale-[1.03] transition-transform duration-500 ease-out"
                            />
                          </div>
                        </div>

                        {/* Footer Strip */}
                        <div className="pt-3 border-t border-theme-border/60 flex items-center justify-between text-xs font-mono text-theme-muted">
                          <span>{project.status || project.role}</span>
                          <div className="flex items-center gap-4">
                            <span>
                              0{index + 1} / 0{projects.length}
                            </span>
                            <Link
                              href={`/projects/${project.slug}`}
                              className="inline-flex items-center gap-1 text-theme-accent hover:underline font-medium"
                            >
                              <HoverRollText text="Deep Dive" />
                              <ArrowRight size={12} />
                            </Link>
                          </div>
                        </div>
                      </SpotlightCard>
                    }
                    back={
                      <div className="flex flex-col justify-between h-full text-xs font-mono">
                        <div>
                          <h4 className="font-sans text-base sm:text-lg font-bold text-theme-primary mb-2 leading-tight">
                            {project.project_name}
                          </h4>

                          <div className="p-3 rounded-xl bg-theme-base/70 border border-theme-border mb-3">
                            <span className="text-[10px] text-theme-accent uppercase font-bold tracking-wider block mb-1">
                              Architecture Breakdown
                            </span>
                            <p className="text-theme-secondary font-sans font-light leading-relaxed text-xs line-clamp-4">
                              {project.long_description || project.description}
                            </p>
                          </div>

                          <div className="space-y-1.5 mb-3 text-[11px]">
                            <div className="flex items-center justify-between py-1 border-b border-theme-border/50">
                              <span className="text-theme-muted">Domain</span>
                              <span className="text-theme-primary font-semibold">
                                {project.category}
                              </span>
                            </div>
                            {project.metrics && (
                              <div className="flex items-center justify-between py-1 border-b border-theme-border/50">
                                <span className="text-theme-muted">Verified Telemetry</span>
                                <span className="text-theme-accent font-semibold">
                                  {project.metrics}
                                </span>
                              </div>
                            )}
                            <div className="flex flex-col py-1 border-b border-theme-border/50 gap-1">
                              <span className="text-theme-muted">Production Tech Stack</span>
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {project.technologies.map((t) => (
                                  <span
                                    key={t}
                                    className="px-1.5 py-0.5 rounded bg-theme-surface text-[10px] border border-theme-border text-theme-primary"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-theme-border flex items-center justify-between text-[11px]">
                          <Link
                            href={`/projects/${project.slug}`}
                            className="text-theme-accent hover:underline flex items-center gap-1 font-sans font-medium"
                          >
                            Inspect Full Architecture &amp; Case Study <ArrowRight size={12} />
                          </Link>
                        </div>
                      </div>
                    }
                  />
                ))}

                {/* Explore All Card */}
                <div className="flex-shrink-0 w-[320px] h-[54vh] min-h-[410px] max-h-[490px] rounded-2xl border border-dashed border-theme-border bg-theme-surface/60 flex flex-col items-center justify-center gap-5 p-7 text-center group hover:border-theme-accent transition-all duration-300">
                  <div className="w-14 h-14 rounded-2xl border border-theme-border bg-theme-surface-elevated flex items-center justify-center text-theme-accent group-hover:scale-110 transition-transform">
                    <Layers size={22} />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold font-sans text-theme-primary mb-2">
                      Explore All Work
                    </h3>
                    <p className="text-xs text-theme-secondary leading-relaxed font-light">
                      Discover all {userData.Projects.length} shipped platforms, RAG pipelines, component libraries, and case studies.
                    </p>
                  </div>

                  <CoordinateInkButton
                    href="/projects"
                    label={`View All (${userData.Projects.length})`}
                    variant="primary"
                    size="sm"
                    rounded="xl"
                    icon={
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    }
                  />
                </div>
              </motion.div>
            </div>

            {/* Bottom Progress Rail */}
            <div className="w-full max-w-7xl mx-auto px-6 lg:px-8 shrink-0 flex items-center justify-center">
              <div className="flex items-center gap-3 text-[11px] font-mono text-theme-muted">
                <span>01</span>
                <div className="w-36 h-1.5 bg-theme-surface rounded-full overflow-hidden border border-theme-border">
                  <motion.div
                    style={{ scaleX: scrollYProgress, transformOrigin: "left" }}
                    className="h-full bg-theme-accent rounded-full"
                  />
                </div>
                <span>0{projects.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile View (< md): Clean Frameless Accordion */}
      <div className="md:hidden px-4 sm:px-6 py-14 flex flex-col gap-6">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-theme-accent uppercase mb-1.5 font-medium">
            <Compass size={13} className="flex-shrink-0" />
            <span>Selected Architectural Systems</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-sans tracking-tight text-theme-primary">
            Selected <span className="text-theme-accent">Production Systems</span>
          </h2>
          <p className="text-xs text-theme-secondary mt-1 font-light">
            Tap any project row to inspect telemetry, stack &amp; links.
          </p>
        </div>

        <div className="border-t border-b border-theme-border/60 divide-y divide-theme-border/50">
          {projects.map((project, index) => {
            const slug = project.slug || project.project_name;
            const isExpanded = expandedMobileSlug === slug;
            const shortTitle = project.project_name.split(" — ")[0];

            return (
              <div
                key={slug}
                className={`transition-colors ${
                  isExpanded ? "border-l-2 border-l-theme-accent pl-3" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedMobileSlug(isExpanded ? "" : slug)}
                  aria-expanded={isExpanded}
                  className="w-full flex items-center justify-between gap-3 py-3.5 text-left min-h-[48px] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`text-xs font-mono font-bold flex-shrink-0 ${
                        isExpanded ? "text-theme-accent" : "text-theme-muted"
                      }`}
                    >
                      0{index + 1}
                    </span>
                    <span
                      className={`text-sm sm:text-base font-bold font-sans truncate ${
                        isExpanded ? "text-theme-accent" : "text-theme-primary"
                      }`}
                    >
                      {shortTitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[11px] font-mono text-theme-muted hidden xs:inline">
                      {project.category.split("&")[0].trim()}
                    </span>
                    <ChevronDown
                      size={15}
                      className={`text-theme-muted transition-transform duration-200 ${
                        isExpanded ? "rotate-180 text-theme-accent" : ""
                      }`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="pb-4 pt-1 flex flex-col gap-2.5 animate-in fade-in duration-150">
                    {project.metrics && (
                      <p className="text-[11px] font-mono text-theme-accent">
                        {project.metrics}
                      </p>
                    )}

                    <p className="text-xs text-theme-secondary leading-relaxed font-light line-clamp-2">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-mono text-theme-muted">
                      {project.technologies.slice(0, 3).map((tech) => (
                        <span key={tech}>· {tech}</span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1.5 flex-wrap">
                      <div className="flex items-center gap-3 flex-wrap text-[11px] font-mono">
                        {project.code_link && (
                          <GitHubRepoBadge repoUrl={project.code_link} />
                        )}
                        {project.demo_link && (
                          <a
                            href={project.demo_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-theme-accent hover:underline"
                          >
                            <ExternalLink size={11} />
                            <span>Demo</span>
                          </a>
                        )}
                        {project.npm_link && (
                          <a
                            href={project.npm_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-red-400 hover:underline"
                          >
                            <Package size={11} />
                            <span>npm</span>
                          </a>
                        )}
                      </div>

                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-mono text-theme-accent font-medium py-1"
                      >
                        <span>Case Study</span>
                        <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-theme-accent py-2 min-h-[44px]"
        >
          <span>Browse All Projects ({userData.Projects.length})</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    </section>
  );
}

export default WorkSection;
