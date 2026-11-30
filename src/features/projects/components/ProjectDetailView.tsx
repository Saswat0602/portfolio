"use client";

import Image from "next/image";
import Link from "next/link";
import { type ProjectData } from "@/lib/data";
import {
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  Zap,
  Package,
  GitBranch,
} from "lucide-react";
import { GitHubRepoBadge } from "./GitHubRepoBadge";
import { CoordinateInkButton } from "@/components/ui/CoordinateInkButton";

interface ProjectDetailViewProps {
  project: ProjectData;
  allProjects: ProjectData[];
}

export function ProjectDetailView({ project, allProjects }: ProjectDetailViewProps) {
  const currentIndex = allProjects.findIndex((p) => p.slug === project.slug);
  const nextProject =
    currentIndex !== -1 && currentIndex + 1 < allProjects.length
      ? allProjects[currentIndex + 1]
      : allProjects[0];

  const hasDistinctDemo = Boolean(project.demo_link && project.demo_link !== project.code_link);

  return (
    <article className="w-full min-h-screen py-8 sm:py-12 px-4 sm:px-6 md:px-8 bg-theme-base text-theme-primary transition-colors duration-300 max-w-full overflow-hidden">
      <div className="max-w-5xl mx-auto">
        {/* Back Link */}
        <div className="mb-6 sm:mb-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-mono text-theme-muted hover:text-theme-primary transition-colors group"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to All Projects</span>
          </Link>
        </div>

        {/* Header */}
        <header className="flex flex-col gap-3 sm:gap-4 mb-8 sm:mb-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-theme-muted">
            <span className="text-theme-accent font-semibold uppercase tracking-wider">
              {project.category}
            </span>
            {project.metrics && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-theme-secondary">{project.metrics}</span>
              </>
            )}
          </div>

          <h1 className="text-2xl xs:text-3xl sm:text-5xl md:text-6xl text-theme-primary tracking-tight leading-tight break-words font-sans font-black">
            {project.project_name}
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-theme-secondary font-light leading-relaxed max-w-3xl">
            {project.description}
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            {hasDistinctDemo && project.demo_link && (
              <CoordinateInkButton
                href={project.demo_link}
                target="_blank"
                rel="noopener noreferrer"
                label="Explore Live System"
                variant="primary"
                size="md"
                rounded="xl"
                icon={<ExternalLink size={14} />}
                iconPosition="left"
                className="w-full sm:w-auto"
              />
            )}

            {project.npm_link && (
              <a
                href={project.npm_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-mono font-semibold transition-all w-full sm:w-auto"
              >
                <Package size={14} />
                <span>npm Package</span>
                <ExternalLink size={12} className="opacity-70" />
              </a>
            )}

            {project.code_link && (
              <GitHubRepoBadge
                repoUrl={project.code_link}
                className="py-2.5 px-4 rounded-xl border border-theme-border bg-theme-surface hover:bg-theme-hover text-theme-primary text-xs font-mono transition-all w-full sm:w-auto justify-center"
              />
            )}

            {!project.demo_link && !project.code_link && !project.npm_link && (
              <div className="inline-flex items-center gap-2 text-xs font-mono text-theme-muted">
                <span className="w-2 h-2 rounded-full bg-theme-accent/80" />
                <span>{project.status || "Proprietary Production System"}</span>
              </div>
            )}
          </div>
        </header>

        {/* Clean Visual Cover */}
        {project.image && (
          <div className="relative w-full h-[200px] xs:h-[240px] sm:h-[340px] md:h-[380px] rounded-2xl overflow-hidden border border-theme-border/70 mb-10 sm:mb-12">
            <Image
              src={project.image}
              alt={project.project_name}
              fill
              sizes="(max-width: 768px) 100vw, 1024px"
              className="object-cover"
              priority
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-theme-base/80 via-transparent to-transparent" />
          </div>
        )}

        {/* Editorial Content + Clean Metadata Sidebar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12">
          {/* Main Editorial Column */}
          <div className="md:col-span-8 flex flex-col gap-10">
            {/* Overview */}
            <section>
              <h2 className="text-xs font-mono uppercase tracking-widest text-theme-accent font-semibold mb-3">
                Overview
              </h2>
              <p className="text-sm sm:text-base text-theme-secondary leading-relaxed">
                {project.long_description || project.description}
              </p>
            </section>

            {/* Execution Pipeline / Layers (from README when available) */}
            {project.pipeline && project.pipeline.length > 0 && (
              <section className="pt-8 border-t border-theme-border/60">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-theme-accent font-semibold mb-5">
                  <GitBranch size={13} />
                  <span>Execution Pipeline &amp; Structure</span>
                </div>
                <div className="divide-y divide-theme-border/50">
                  {project.pipeline.map((step, idx) => (
                    <div
                      key={idx}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
                    >
                      <span className="text-xs font-mono font-semibold text-theme-primary sm:w-52 flex-shrink-0">
                        {step.label}
                      </span>
                      <span className="text-xs sm:text-sm text-theme-secondary leading-relaxed">
                        {step.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Architecture */}
            {project.architecture && project.architecture.length > 0 && (
              <section className="pt-8 border-t border-theme-border/60">
                <h2 className="text-xs font-mono uppercase tracking-widest text-theme-accent font-semibold mb-4">
                  Architecture &amp; Engineering
                </h2>
                <ul className="flex flex-col gap-3">
                  {project.architecture.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Zap size={14} className="text-theme-accent mt-1 flex-shrink-0" />
                      <span className="text-xs sm:text-sm text-theme-secondary leading-relaxed break-words">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Highlights */}
            {project.highlights && project.highlights.length > 0 && (
              <section className="pt-8 border-t border-theme-border/60">
                <h2 className="text-xs font-mono uppercase tracking-widest text-theme-accent font-semibold mb-4">
                  Key Results
                </h2>
                <ul className="flex flex-col gap-3">
                  {project.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 size={14} className="text-theme-accent mt-1 flex-shrink-0" />
                      <span className="text-xs sm:text-sm text-theme-secondary leading-relaxed break-words">
                        {highlight}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Clean Hairline Sidebar */}
          <aside className="md:col-span-4 flex flex-col gap-8">
            <div className="border-t border-theme-border/60 pt-5 md:border-t-0 md:pt-0 flex flex-col gap-3 text-xs font-mono">
              <h3 className="uppercase tracking-widest text-theme-muted font-semibold mb-1">
                Project Details
              </h3>

              <div className="flex items-center justify-between gap-3 py-2.5 border-b border-theme-border/50">
                <span className="text-theme-muted">Domain</span>
                <span className="text-theme-primary font-medium text-right">{project.category}</span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5 border-b border-theme-border/50">
                <span className="text-theme-muted">Status</span>
                <span className="text-theme-primary font-medium text-right">
                  {project.status || "Production"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5 border-b border-theme-border/50">
                <span className="text-theme-muted">Role</span>
                <span className="text-theme-accent font-medium text-right">
                  {project.role || "Fullstack Engineer"}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase tracking-widest text-theme-muted font-semibold mb-3">
                Tech Stack
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-md border border-theme-border/70 text-[11px] font-mono text-theme-secondary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {nextProject && (
              <Link
                href={`/projects/${nextProject.slug}`}
                className="group pt-5 border-t border-theme-border/60 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between text-xs font-mono text-theme-muted group-hover:text-theme-accent transition-colors">
                  <span>Next Project</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
                <span className="text-sm font-semibold font-sans text-theme-primary group-hover:text-theme-accent transition-colors line-clamp-1">
                  {nextProject.project_name}
                </span>
              </Link>
            )}
          </aside>
        </div>
      </div>
    </article>
  );
}
