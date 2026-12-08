"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis, { type ScrollToOptions } from "lenis";

let activeLenis: Lenis | null = null;

/**
 * Smoothly scrolls to an element, CSS selector, or pixel offset using the active
 * Lenis instance, falling back cleanly to native scrolling when Lenis is inactive
 * (e.g., prefers-reduced-motion).
 */
export function scrollToTarget(
  target: string | number | HTMLElement,
  options?: ScrollToOptions
): void {
  if (typeof window === "undefined") return;

  if (activeLenis) {
    activeLenis.scrollTo(target, {
      duration: 0.95,
      ...options,
    });
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
    return;
  }

  const el =
    typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  el?.scrollIntoView({ behavior: "smooth" });
}

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

/**
 * Global Lenis smooth-scroll provider matching the crisp exponential ease-out curve.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 0.95,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.15,
      touchMultiplier: 1.8,
      allowNestedScroll: true,
      anchors: true,
    });

    lenisRef.current = lenis;
    activeLenis = lenis;

    const syncLockWithOverflow = () => {
      const locked =
        document.documentElement.style.overflow === "hidden" ||
        document.body.style.overflow === "hidden";
      if (locked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    syncLockWithOverflow();

    const overflowObserver = new MutationObserver(syncLockWithOverflow);
    overflowObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style"],
    });
    overflowObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["style"],
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      overflowObserver.disconnect();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    const rafId = requestAnimationFrame(() => {
      lenis.resize();
    });

    return () => cancelAnimationFrame(rafId);
  }, [pathname]);

  return <>{children}</>;
}
