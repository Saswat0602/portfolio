"use client";

import { useCallback } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { runAsymmetricThemeTransition } from "@/components/theme/themeTransitionFx";

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { theme, setTheme, mounted } = useTheme();

  // Dark is the primary blueprint default before mount to match SSR
  const currentTheme = mounted ? theme : "dark";
  const isDark = currentTheme === "dark";

  const handleToggle = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const nextTheme = currentTheme === "light" ? "dark" : "light";
      runAsymmetricThemeTransition(e.currentTarget, currentTheme, () => {
        flushSync(() => {
          setTheme(nextTheme);
        });
      });
    },
    [currentTheme, setTheme]
  );

  return (
    <button
      type="button"
      onClick={handleToggle}
      data-state={currentTheme}
      aria-pressed={isDark}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "Light" : "Dark"} mode`}
      className={`t-pill relative w-[72px] h-[34px] rounded-full border border-theme-strong bg-theme-surface inline-flex items-center flex-shrink-0 cursor-pointer transition-colors duration-200 hover:border-theme-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${className}`}
    >
      <span
        className={`t-pill-thumb w-6 h-6 rounded-full bg-[var(--color-text-primary)] text-[var(--color-text-inverse)] flex items-center justify-center absolute top-[4px] left-[4px] pointer-events-none transition-transform duration-200 ${
          isDark ? "translate-x-[38px]" : "translate-x-0"
        }`}
      >
        {isDark ? (
          <Moon size={12} strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <Sun size={12} strokeWidth={2.2} aria-hidden="true" />
        )}
      </span>
    </button>
  );
}

export default ThemeToggle;
