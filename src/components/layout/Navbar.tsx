"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, FileText, Terminal } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { scrollToTarget } from "./SmoothScrollProvider";
import { CoordinateInkButton } from "@/components/ui/CoordinateInkButton";
import { HoverRollText } from "@/components/ui/motion";
import { SRLogoMark } from "@/components/ui/SRLogoMark";

const DevTerminalModal = dynamic(
  () =>
    import("@/features/playground/components/DevTerminalModal").then(
      (mod) => mod.DevTerminalModal
    ),
  { ssr: false }
);

export function Navbar() {
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [hasLoadedTerminal, setHasLoadedTerminal] = useState(false);
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 32,
    restDelta: 0.001,
  });

  const openTerminal = useCallback(() => {
    setHasLoadedTerminal(true);
    setTerminalOpen(true);
  }, []);

  // Global keyboard shortcut to open Developer Terminal (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setHasLoadedTerminal(true);
        setTerminalOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleNavClick = (
    e?: React.MouseEvent<HTMLElement>,
    href: string = "/"
  ) => {
    if (href.startsWith("/#") && pathname === "/") {
      e?.preventDefault();
      const targetId = href.replace("/#", "");
      const elem = document.getElementById(targetId);
      if (elem) {
        scrollToTarget(elem);
        window.history.pushState(null, "", href);
      }
    } else if (href === "/" && pathname === "/") {
      e?.preventDefault();
      scrollToTarget(0);
      window.history.pushState(null, "", "/");
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-transparent pointer-events-none py-3.5 sm:py-4">
        <motion.div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-theme-accent to-transparent origin-left pointer-events-none"
          style={{ scaleX: progressScaleX }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Left: Clean Brand Mark (Center Intentionally Empty — Zero Tabs) */}
          <Link
            href="/"
            onClick={(e) => handleNavClick(e, "/")}
            className="pointer-events-auto group/sr flex items-center justify-center h-9 text-theme-primary transition-transform active:scale-95 flex-shrink-0"
            aria-label="Saswat Ranjan Mohanty - Home"
          >
            <SRLogoMark
              variant="monolith"
              interactive
              className="w-8 sm:w-9 h-auto"
            />
          </Link>

          {/* Right: Quiet Utilities + t-pill Asymmetric ThemeToggle + Contact CTA */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={openTerminal}
              className="h-8 px-2 sm:px-2.5 rounded-lg hover:bg-theme-surface/70 text-xs font-mono font-medium flex items-center gap-1.5 transition-colors text-theme-secondary hover:text-theme-primary cursor-pointer"
              aria-label="Open Developer Terminal (Cmd+K)"
              title="Open Developer Terminal (Cmd+K)"
            >
              <Terminal size={14} className="text-theme-accent flex-shrink-0" />
              <span className="hidden sm:inline text-[11px] opacity-80">⌘K</span>
            </button>

            <a
              href="/resume"
              target="_blank"
              rel="noopener noreferrer"
              className="h-8 px-2 sm:px-2.5 rounded-lg hover:bg-theme-surface/70 text-theme-secondary hover:text-theme-primary text-xs font-mono font-medium flex items-center gap-1.5 transition-colors group"
              aria-label="View Resume (PDF)"
              title="Resume (PDF)"
            >
              <FileText size={14} className="text-theme-accent flex-shrink-0" />
              <span className="hidden sm:inline">
                <HoverRollText text="Resume" />
              </span>
            </a>

            <div className="hidden sm:block h-4 w-px bg-theme-border/60 mx-0.5" />

            <ThemeToggle />

            <CoordinateInkButton
              href="/#contact"
              onClick={(e) => handleNavClick(e, "/#contact")}
              label="Contact"
              variant="primary"
              size="sm"
              rounded="full"
              icon={
                <ArrowUpRight
                  size={13}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              }
              className="h-[34px] flex-shrink-0"
            />
          </div>
        </div>
      </header>

      {/* Global Developer Terminal & AI Command Runner Modal (loaded lazily on demand) */}
      {hasLoadedTerminal && (
        <DevTerminalModal
          isOpen={terminalOpen}
          onClose={() => setTerminalOpen(false)}
        />
      )}
    </>
  );
}
