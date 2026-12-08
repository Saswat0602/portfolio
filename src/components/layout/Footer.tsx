"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { HoverRollLink } from "@/components/ui/motion";
import { scrollToTarget } from "./SmoothScrollProvider";

export function Footer() {
  return (
    <footer className="w-full max-w-full overflow-hidden border-t border-theme-border pt-6 pb-20 sm:py-8 text-xs text-theme-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="font-mono text-center sm:text-left text-[11px] sm:text-xs">
          © 2026 Saswat Ranjan Mohanty • Bhubaneswar, India
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 font-mono text-[11px] sm:text-xs">
          <Link
            href="/projects"
            className="hover:text-theme-primary transition-colors py-1"
          >
            Projects
          </Link>
          <Link
            href="/playground"
            className="hover:text-theme-primary transition-colors py-1"
          >
            Playground
          </Link>
          <a
            href="/resume"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-theme-primary transition-colors py-1"
          >
            Resume
          </a>

          <span aria-hidden="true" className="hidden sm:inline text-theme-border-strong">
            ·
          </span>

          <HoverRollLink
            href="https://github.com/saswat0602"
            label="GitHub"
            target="_blank"
            className="hover:text-theme-primary transition-colors py-1"
          />
          <HoverRollLink
            href="https://linkedin.com/in/saswat0602"
            label="LinkedIn"
            target="_blank"
            className="hover:text-theme-primary transition-colors py-1"
          />
          <HoverRollLink
            href="mailto:saswatranjan0602@gmail.com"
            label="Email"
            className="hover:text-theme-primary transition-colors py-1"
          />

          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            aria-label="Back to top"
            title="Back to top"
            className="ml-1 w-8 h-8 rounded-full border border-theme-border bg-theme-surface hover:border-theme-accent hover:text-theme-accent flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer text-theme-secondary"
          >
            <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
