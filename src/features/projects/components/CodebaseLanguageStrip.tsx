"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GitBranch } from "lucide-react";
import type { GitHubContributionsData, LanguageStat } from "../services/github";

interface SelectedLang {
  language: string;
  percentage: number;
  count: number;
  color: string;
}

/**
 * Frameless, lightweight codebase language breakdown bar powered by live GitHub telemetry.
 * Designed to sit cleanly near the Projects section without heavy card boxes.
 */
export function CodebaseLanguageStrip() {
  const [data, setData] = useState<GitHubContributionsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLang, setActiveLang] = useState<SelectedLang | null>(null);
  const [barVisible, setBarVisible] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/github/contributions")
      .then((res) => (res.ok ? res.json() : null))
      .then((resData: GitHubContributionsData | null) => {
        if (mounted && resData) {
          setData(resData);
        }
      })
      .catch(() => {
        // Silently ignore if offline or rate-limited
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const languages = useMemo<LanguageStat[]>(
    () => (data?.languages || []).slice(0, 6),
    [data?.languages]
  );

  useEffect(() => {
    const el = barRef.current;
    if (!el || barVisible) return;
    if (typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(() => setBarVisible(true), 0);
      return () => clearTimeout(timer);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setBarVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [barVisible, languages.length]);

  if (loading) {
    return (
      <div className="w-full py-4 border-t border-theme-border/60 animate-pulse">
        <div className="h-3 w-48 rounded bg-theme-surface-elevated mb-3" />
        <div className="h-2.5 w-full rounded-full bg-theme-surface-elevated mb-3" />
        <div className="flex gap-3">
          <div className="h-2.5 w-16 rounded bg-theme-surface-elevated" />
          <div className="h-2.5 w-16 rounded bg-theme-surface-elevated" />
          <div className="h-2.5 w-16 rounded bg-theme-surface-elevated" />
        </div>
      </div>
    );
  }

  if (languages.length === 0) return null;

  return (
    <div className="w-full pt-5 border-t border-theme-border/60">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-[11px] sm:text-xs font-mono">
        <div className="inline-flex items-center gap-1.5 text-theme-primary font-semibold">
          <GitBranch size={13} className="text-theme-accent flex-shrink-0" />
          <span>Codebase Languages</span>
        </div>

        <span className="text-theme-muted tabular-nums">
          {activeLang ? (
            <span className="text-theme-accent font-medium">
              {activeLang.language} · {activeLang.percentage}% ({activeLang.count}{" "}
              {activeLang.count === 1 ? "repo" : "repos"})
            </span>
          ) : (
            `${data?.totalContributions?.toLocaleString() ?? "0"} commits · ${data?.publicRepos ?? 0} repos`
          )}
        </span>
      </div>

      {/* Animated Stacked Bar (pure CSS transform) */}
      <div
        ref={barRef}
        className="w-full h-2.5 rounded-full overflow-hidden flex bg-theme-surface-elevated/80 mb-3.5"
      >
        {languages.map((item, idx) => {
          const isActive = activeLang?.language === item.language;
          const isDimmed = Boolean(activeLang && activeLang.language !== item.language);

          return (
            <button
              key={item.language}
              type="button"
              aria-label={`${item.language} ${item.percentage}%`}
              onMouseEnter={() => setActiveLang(item)}
              onMouseLeave={() => setActiveLang(null)}
              onClick={() =>
                setActiveLang((curr) =>
                  curr?.language === item.language ? null : item
                )
              }
              style={{
                width: `${item.percentage}%`,
                backgroundColor: item.color,
                transformOrigin: "left center",
                transform: barVisible ? "scaleX(1)" : "scaleX(0)",
                transitionDelay: `${idx * 45}ms`,
              }}
              className={`h-full cursor-pointer transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                isActive ? "brightness-125" : isDimmed ? "opacity-35" : "opacity-95 hover:opacity-100"
              }`}
            />
          );
        })}
      </div>

      {/* Frameless Inline Language Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-mono">
        {languages.map((item) => {
          const isActive = activeLang?.language === item.language;
          return (
            <button
              key={item.language}
              type="button"
              onMouseEnter={() => setActiveLang(item)}
              onMouseLeave={() => setActiveLang(null)}
              onClick={() =>
                setActiveLang((curr) =>
                  curr?.language === item.language ? null : item
                )
              }
              className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isActive ? "text-theme-primary font-semibold" : "text-theme-secondary hover:text-theme-primary"
              }`}
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.language}</span>
              <span className="text-theme-muted tabular-nums">{item.percentage}%</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
