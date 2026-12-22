"use client";

import { ElasticToggle } from "@/components/elastic-toggle";
import { useTheme } from "@/components/theme-provider";
import styles from "./elastic-toggle.module.css";

export function ThemeToggle({
  labels,
  className = "",
  compact = false,
}: {
  labels: { label?: string; light: string; dark: string; system: string };
  className?: string;
  compact?: boolean;
}) {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <div className={`${styles.themeGroup} ${className}`}>
      <ElasticToggle
        checked={resolvedTheme === "dark"}
        onChange={(dark) => setTheme(dark ? "dark" : "light")}
        label={labels.label ? `${labels.label}: ${labels.dark}` : labels.dark}
        title={`${labels.light} / ${labels.dark}`}
        className={compact ? styles.compactThemeControl : styles.themeControl}
        left={
          <svg fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor">
            <title>{labels.light}</title>
            <circle cx="12" cy="12" r="4" />
            <path strokeLinecap="round" d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
          </svg>
        }
        right={
          <svg fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor">
            <title>{labels.dark}</title>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
          </svg>
        }
      />
      <button
        type="button"
        onClick={() => setTheme("system")}
        aria-label={labels.system}
        aria-pressed={theme === "system"}
        title={labels.system}
        className={styles.system}
      >
        <svg aria-hidden="true" width="17" height="17" fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor">
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path strokeLinecap="round" d="M8 21h8m-4-4v4" />
        </svg>
      </button>
    </div>
  );
}
