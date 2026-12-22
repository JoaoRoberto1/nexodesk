"use client";

import { useId } from "react";
import { useTheme, type Theme } from "@/components/theme-provider";

const THEMES: Theme[] = ["light", "dark", "system"];

export function ThemeToggle({
  labels,
  className = "",
  compact = false,
}: {
  labels: { label?: string; light: string; dark: string; system: string };
  className?: string;
  compact?: boolean;
}) {
  const { theme, setTheme } = useTheme();
  const id = useId();

  return (
    <div className={`relative shrink-0 ${compact ? "w-[6.5rem]" : "w-[7.5rem]"} ${className}`}>
      <label htmlFor={id} className="sr-only">
        {labels.label ?? labels.system}
      </label>
      <select
        id={id}
        value={theme}
        onChange={(event) => setTheme(event.target.value as Theme)}
        className="min-h-10 w-full cursor-pointer appearance-none rounded-lg border border-zinc-300 bg-surface py-2 pl-3 pr-8 text-sm font-medium text-foreground transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:border-zinc-700 dark:hover:border-accent"
      >
        {THEMES.map((option) => (
          <option key={option} value={option}>
            {labels[option]}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth="1.8"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}
