"use client";

import "./CareerSection.css";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { userData } from "@/lib/data";
import { Calendar, MapPin, Compass, ChevronDown } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function CareerSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [expandedMobile, setExpandedMobile] = useState<Record<number, boolean>>({});

  const toggleMobileExpand = (idx: number) => {
    setExpandedMobile((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const careerTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          end: "bottom 90%",
          scrub: 0.25,
          invalidateOnRefresh: true,
        },
      });

      careerTimeline
        .fromTo(
          ".career-timeline",
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, transformOrigin: "top center", duration: 1, ease: "none" },
          0
        )
        .fromTo(
          ".career-info-box",
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, stagger: 0.15, duration: 0.5 },
          0
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const experiences = userData.experience;

  return (
    <div id="experience" className="career-section text-theme-primary" ref={sectionRef}>
      <div className="career-container">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-5 sm:mb-16">
          <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-mono uppercase tracking-widest text-theme-accent mb-2 sm:mb-3 font-medium">
            <Compass size={12} className="flex-shrink-0" />
            <span>Professional Experience</span>
          </div>

          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black font-sans text-theme-primary tracking-tight mb-2 sm:mb-4 break-words">
            Professional Experience
          </h2>

          <p className="hidden sm:block max-w-2xl text-sm md:text-base text-theme-secondary font-light leading-relaxed px-2">
            Software Development Engineer at NetTantra Technologies, engineering scalable full-stack web and mobile systems alongside automated video generation pipelines, agentic copilots, and pgvector RAG.
          </p>
        </div>

        <div className="career-info">
          {/* Animated vertical timeline bar */}
          <div className="career-timeline">
            <div className="career-dot" />
          </div>

          {experiences.map((exp, index) => {
            const isEven = index % 2 === 0;
            const isPresent = exp.duration.toLowerCase().includes("present");
            const isMobileOpen = Boolean(expandedMobile[index]);

            return (
              <div
                key={`${exp.company}-${index}`}
                className={`career-info-box ${isEven ? "career-left" : "career-right"}`}
              >
                {/* Column 1: Role, Company, Date & Skills */}
                <div className="career-info-in">
                  <div className="career-role">
                    {/* Mobile clean open metadata line (Zero pill boxes), Desktop retains rich pills */}
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1 sm:mb-3 text-[11px] sm:text-xs font-mono">
                      <span className="inline-flex items-center gap-1 md:px-3 md:py-1 md:rounded-lg font-semibold text-theme-accent md:bg-theme-accent-subtle md:border md:border-theme-border">
                        <Calendar size={11} className="flex-shrink-0 hidden sm:inline" />
                        <span>{exp.duration}</span>
                      </span>

                      {isPresent && (
                        <>
                          <span className="md:hidden text-theme-muted">·</span>
                          <span className="md:px-2 md:py-0.5 md:rounded-full text-[10px] font-semibold text-emerald-400 md:bg-emerald-500/10 md:border md:border-emerald-500/25">
                            CURRENT
                          </span>
                        </>
                      )}

                      <span className="hidden sm:inline-flex text-[11px] text-theme-muted items-center gap-1">
                        <MapPin size={10} className="flex-shrink-0" />
                        <span>{exp.location.split("·")[0].trim()}</span>
                      </span>
                    </div>

                    {/* Role Title & Company */}
                    <h4 className="text-base sm:text-2xl font-bold font-sans text-theme-primary mb-0.5 sm:mb-1 tracking-tight">
                      {exp.title}
                    </h4>
                    <h5 className="text-xs sm:text-sm font-semibold text-theme-accent md:mb-3">
                      {exp.company}
                    </h5>

                    {/* Skill Tags — hidden on collapsed mobile to avoid boxes, inline text on expand */}
                    <div className={`${isMobileOpen ? "flex flex-wrap gap-x-3 gap-y-1 mt-2" : "hidden"} md:flex career-skills`}>
                      {exp.skills.map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] font-mono text-theme-muted md:career-skill-tag"
                        >
                          <span className="md:hidden">· </span>{skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Column 2: Responsibilities & Impact (Frameless on mobile) */}
                <div className="career-desc-col">
                  <p
                    className={`${
                      isMobileOpen ? "block mb-2.5" : "hidden md:block"
                    } text-xs sm:text-sm text-theme-secondary font-light leading-relaxed md:mb-4`}
                  >
                    {exp.description}
                  </p>

                  {exp.responsibilities && exp.responsibilities.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleMobileExpand(index)}
                        aria-expanded={isMobileOpen}
                        className="md:hidden inline-flex items-center gap-1 text-[11px] font-mono font-medium text-theme-muted hover:text-theme-accent py-1 min-h-[32px] cursor-pointer"
                      >
                        <span>
                          {isMobileOpen
                            ? "Hide details"
                            : `View impact (${exp.responsibilities.length})`}
                        </span>
                        <ChevronDown
                          size={12}
                          className={`transition-transform duration-200 ${
                            isMobileOpen ? "rotate-180 text-theme-accent" : ""
                          }`}
                        />
                      </button>

                      <ul
                        className={`${
                          isMobileOpen ? "flex mt-2" : "hidden"
                        } md:flex flex-col gap-2 sm:gap-2.5`}
                      >
                        {exp.responsibilities.map((resp, rIdx) => {
                          const colonIdx = resp.indexOf(":");
                          const hasPrefix = colonIdx > 0 && colonIdx < 48;
                          const prefix = hasPrefix ? resp.slice(0, colonIdx) : "";
                          const detail = hasPrefix ? resp.slice(colonIdx + 1).trimStart() : resp;

                          return (
                            <li
                              key={rIdx}
                              className="flex items-start gap-2.5 text-xs text-theme-secondary leading-relaxed group/item"
                            >
                              <span
                                aria-hidden="true"
                                className="text-theme-accent font-mono select-none mt-0.5 flex-shrink-0"
                              >
                                —
                              </span>
                              <span>
                                {hasPrefix ? (
                                  <>
                                    <strong className="font-semibold text-theme-primary">
                                      {prefix}:
                                    </strong>{" "}
                                    {detail}
                                  </>
                                ) : (
                                  resp
                                )}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CareerSection;
