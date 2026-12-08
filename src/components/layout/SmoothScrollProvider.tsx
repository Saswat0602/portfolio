"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis, { type ScrollToOptions } from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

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
 * Global Lenis smooth-scroll provider matching the crisp exponential ease-out curve
 * and synced frame-for-frame with GSAP ScrollTrigger via gsap.ticker.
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

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", onLenisScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      overflowObserver.disconnect();
      lenis.off("scroll", onLenisScroll);
      gsap.ticker.remove(onTick);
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
      ScrollTrigger.refresh();
    });

    return () => cancelAnimationFrame(rafId);
  }, [pathname]);

  return <>{children}</>;
}
