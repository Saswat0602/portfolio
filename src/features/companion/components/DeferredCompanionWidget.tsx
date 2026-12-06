"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { useCompanionReaction } from "../context/CompanionReactionContext";

const CompanionCornerWidget = dynamic(
  () => import("./CompanionCornerWidget").then((mod) => mod.CompanionCornerWidget),
  { ssr: false }
);

const emptySubscribe = () => () => {};

export function DeferredCompanionWidget() {
  const { hoverTarget, lastCue } = useCompanionReaction();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [idleReady, setIdleReady] = useState(false);

  useEffect(() => {
    if (!mounted || idleReady) return;

    let cancelled = false;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(
        () => {
          if (!cancelled) setIdleReady(true);
        },
        { timeout: 900 }
      );
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }

    const timer = window.setTimeout(() => {
      if (!cancelled) setIdleReady(true);
    }, 600);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [idleReady, mounted]);

  if (!mounted) return null;

  const shouldMount = idleReady || Boolean(hoverTarget) || Boolean(lastCue);
  return shouldMount ? <CompanionCornerWidget /> : null;
}
