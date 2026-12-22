"use client";

import { useState, type ReactNode } from "react";
import styles from "./elastic-toggle.module.css";

type ElasticToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  left: ReactNode;
  right: ReactNode;
  className?: string;
  disabled?: boolean;
  busy?: boolean;
  title?: string;
};

export function ElasticToggle({
  checked,
  onChange,
  label,
  left,
  right,
  className = "",
  disabled = false,
  busy = false,
  title,
}: ElasticToggleProps) {
  const [hasInteracted, setHasInteracted] = useState(false);

  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      title={title}
      className={`${styles.toggle} ${className}`}
      data-checked={checked}
      data-animated={hasInteracted}
      onClick={() => {
        setHasInteracted(true);
        onChange(!checked);
      }}
    >
      <span className={styles.thumb} aria-hidden="true" />
      <span className={styles.option} data-active={!checked} aria-hidden="true">
        {left}
      </span>
      <span className={styles.option} data-active={checked} aria-hidden="true">
        {right}
      </span>
    </button>
  );
}
