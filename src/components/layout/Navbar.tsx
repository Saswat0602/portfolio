"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { Menu, X, ArrowUpRight, FileText, Terminal } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";
import { ThemeToggle } from "./ThemeToggle";
import { GooeyNav } from "./GooeyNav";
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
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [hasLoadedTerminal, setHasLoadedTerminal] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      return `/${window.location.hash}`;
    }
    return "";
  });
  const pathname = usePathname();

  const openTerminal = useCallback(() => {
    setHasLoadedTerminal(true);
    setTerminalOpen(true);
  }, []);

  // Lock background page scroll while mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else if (!terminalOpen) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen, terminalOpen]);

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

  // Determine active tab across dynamic routes and homepage sections
  const activeTab = (() => {
    if (pathname === "/about") return "/about";
    if (pathname.startsWith("/projects")) return "/projects";
    if (pathname.startsWith("/playground")) return "/playground";
    if (pathname === "/") return activeSection;
    return pathname;
  })();

  // Single rAF-throttled passive scroll listener + IntersectionObserver for homepage sections
  useEffect(() => {
    let rafId = 0;

    const syncScrollState = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 20);
      if (pathname === "/" && y < 260) {
        setActiveSection("");
      }
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(syncScrollState);
    };

    syncScrollState();
    window.addEventListener("scroll", handleScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (pathname === "/" && typeof IntersectionObserver !== "undefined") {
      const sections = ["projects", "skills", "experience", "contact"];
      const sectionElements = sections
        .map((id) => document.getElementById(id))
        .filter(Boolean) as HTMLElement[];

      if (sectionElements.length > 0) {
        observer = new IntersectionObserver(
          (entries) => {
            const visibleEntry = entries.find((entry) => entry.isIntersecting);
            if (visibleEntry) {
              setActiveSection(`/#${visibleEntry.target.id}`);
            }
          },
          {
            rootMargin: "-20% 0px -55% 0px",
            threshold: 0.1,
          }
        );
        sectionElements.forEach((el) => observer?.observe(el));
      }
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      observer?.disconnect();
    };
  }, [pathname]);

  // Smooth in-page scrolling when navigating to hash sections
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const id = window.location.hash.replace("#", "");
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const handleNavClick = (
    e?: React.MouseEvent<HTMLElement>,
    href: string = "/"
  ) => {
    if (href.startsWith("/#") && pathname === "/") {
      e?.preventDefault();
      setActiveSection(href);
      const targetId = href.replace("/#", "");
      const elem = document.getElementById(targetId);
      if (elem) {
        elem.scrollIntoView({ behavior: "smooth" });
        window.history.pushState(null, "", href);
      }
      setMobileMenuOpen(false);
    } else if (href === "/" && pathname === "/") {
      e?.preventDefault();
      setActiveSection("");
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.pushState(null, "", "/");
      setMobileMenuOpen(false);
    } else {
      setMobileMenuOpen(false);
    }
  };

  return (
    <>
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || mobileMenuOpen
          ? "bg-theme-surface/95 backdrop-blur-xl border-b border-theme-border shadow-md py-3"
          : "bg-theme-base/90 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-b border-theme-border/60 md:border-transparent py-3 md:py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3">
        {/* Clean Geometric SR Vector Mark */}
        <Link
          href="/"
          onClick={(e) => handleNavClick(e, "/")}
          className="group/sr flex items-center justify-center h-10 px-1 text-theme-primary transition-transform active:scale-95 flex-shrink-0"
          aria-label="Saswat Ranjan Mohanty - Home"
        >
          <SRLogoMark
            variant="monolith"
            interactive
            className="w-8 sm:w-9 h-auto"
          />
        </Link>

        {/* Desktop Nav Links with Liquid-Mercury Gooey Metaball Pill */}
        <nav className="hidden lg:flex items-center justify-center">
          <GooeyNav
            items={siteConfig.navLinks.map((link) => ({
              id: link.href,
              label: link.label,
              href: link.href,
            }))}
            activeId={activeTab}
            onSelect={(id, href, e) => handleNavClick(e, href || id)}
          />
        </nav>

        {/* Right Controls: Theme Toggle + Terminal + Resume + Socials + CTA */}
        <div className="hidden md:flex items-center gap-2 lg:gap-2.5 flex-shrink-0">
          <ThemeToggle className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl" />

          {/* Developer Terminal & AI Command Runner Button */}
          <button
            type="button"
            onClick={openTerminal}
            className="h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl border border-theme-border bg-theme-surface/80 hover:bg-theme-hover hover:border-sky-400/50 text-xs font-mono font-medium flex items-center gap-1.5 transition-all text-theme-primary cursor-pointer shadow-xs active:scale-95 group"
            aria-label="Open Developer Terminal & AI Command Runner (Cmd+K)"
            title="Open Developer Terminal & AI Command Runner (Cmd+K)"
          >
            <Terminal size={14} className="text-sky-400 flex-shrink-0 group-hover:rotate-6 transition-transform" />
            <HoverRollText text="Terminal" />
            <span className="hidden xl:inline-block text-[10px] text-zinc-500 font-mono px-1 py-0.5 rounded bg-black/5 dark:bg-white/5 border border-theme-border leading-none">
              ⌘K
            </span>
          </button>

          {/* Resume PDF Link with Hover Roll Effect */}
          <a
            href="/saswat_ranjan_mohanty.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl border border-theme-border bg-theme-surface/80 hover:bg-theme-hover hover:border-theme-accent text-theme-secondary hover:text-theme-primary text-xs font-mono font-medium flex items-center gap-1.5 transition-all shadow-xs group"
            aria-label="View Resume (PDF)"
          >
            <FileText size={14} className="text-theme-accent flex-shrink-0 group-hover:scale-105 transition-transform" />
            <HoverRollText text="Resume" />
          </a>

          <div className="h-4 w-px bg-theme-border mx-0.5" />

          {/* GitHub Icon Button */}
          <a
            href="https://github.com/Saswat0602"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-theme-border bg-theme-surface/80 hover:bg-theme-hover hover:border-theme-accent flex items-center justify-center text-theme-secondary hover:text-theme-primary transition-all shadow-xs group"
            aria-label="GitHub"
          >
            <GithubIcon size={16} className="group-hover:scale-110 transition-transform" />
          </a>

          {/* LinkedIn Icon Button */}
          <a
            href="https://www.linkedin.com/in/saswat0602"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-theme-border bg-theme-surface/80 hover:bg-theme-hover hover:border-theme-accent flex items-center justify-center text-theme-secondary hover:text-theme-primary transition-all shadow-xs group"
            aria-label="LinkedIn"
          >
            <LinkedinIcon size={16} className="group-hover:scale-110 transition-transform" />
          </a>

          {/* Primary CTA */}
          <CoordinateInkButton
            href="/#contact"
            onClick={(e) => handleNavClick(e, "/#contact")}
            label="Let's Connect"
            variant="primary"
            size="sm"
            rounded="xl"
            icon={<ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />}
            className="h-9 sm:h-10 flex-shrink-0"
          />
        </div>

        {/* Mobile Right Bar: Clean frameless minimal icons (44px touch targets) */}
        <div className="md:hidden flex items-center gap-1 flex-shrink-0">
          <ThemeToggle className="w-10 h-10 !border-transparent !bg-transparent !shadow-none hover:!bg-theme-surface/50" />

          <button
            type="button"
            onClick={openTerminal}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-sky-400 hover:bg-theme-surface/50 transition-colors cursor-pointer"
            aria-label="Open Developer Terminal"
            title="Open Terminal"
          >
            <Terminal size={17} />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-theme-primary hover:bg-theme-surface/50 transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 top-[56px] sm:top-[64px] bg-black/70 z-40 md:hidden touch-none animate-in fade-in duration-200"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer (Clean frameless list, no Playground on mobile, sits cleanly above Companion) */}
      {mobileMenuOpen && (
        <div className="md:hidden relative z-50 border-b border-theme-border bg-theme-surface/98 px-5 py-4 animate-in slide-in-from-top-3 duration-200 shadow-2xl max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain">
          <div className="flex flex-col divide-y divide-theme-border/40 mb-4">
            {siteConfig.navLinks
              .filter((link) => link.href !== "/playground")
              .map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="group py-3 text-sm font-medium text-theme-secondary hover:text-theme-primary transition-colors flex items-center justify-between min-h-[44px] touch-manipulation"
                >
                  <HoverRollText text={link.label} />
                  <ArrowUpRight size={14} className="text-theme-muted group-hover:text-theme-accent transition-colors" />
                </Link>
              ))}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openTerminal();
              }}
              className="py-3 text-sm font-medium text-sky-400 flex items-center justify-between min-h-[44px] touch-manipulation font-mono text-left cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Terminal size={15} />
                <span>Developer Terminal</span>
              </span>
              <ArrowUpRight size={14} className="text-sky-400/70" />
            </button>

            <a
              href="/saswat_ranjan_mohanty.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 text-sm font-medium text-theme-accent flex items-center justify-between min-h-[44px] touch-manipulation font-mono"
            >
              <span className="flex items-center gap-2">
                <FileText size={15} />
                <span>Resume (PDF)</span>
              </span>
              <ArrowUpRight size={14} />
            </a>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-theme-border/60">
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/Saswat0602"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-theme-secondary hover:text-theme-primary min-h-[44px]"
                aria-label="GitHub"
              >
                <GithubIcon size={16} />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/saswat0602"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-theme-secondary hover:text-theme-primary min-h-[44px]"
                aria-label="LinkedIn"
              >
                <LinkedinIcon size={16} />
                <span>LinkedIn</span>
              </a>
            </div>

            <CoordinateInkButton
              href="/#contact"
              onClick={(e) => handleNavClick(e, "/#contact")}
              label="Connect"
              variant="primary"
              size="sm"
              rounded="xl"
              icon={<ArrowUpRight size={14} />}
              className="min-h-[40px]"
            />
          </div>
        </div>
      )}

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
