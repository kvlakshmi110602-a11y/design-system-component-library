import React, { useId, useState } from "react";

/**
 * The library itself: a small set of accessible, token-driven components.
 * In Storybook each export gets stories for its variants and states
 * (see the `stories` list per component in lib/designSystem.js).
 */

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  children,
  onClick,
}: {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={`ds-button ds-button--${variant} ds-button--${size}`}
      aria-busy={loading || undefined}
      disabled={disabled}
      onClick={onClick}
    >
      {loading ? "Working…" : children}
    </button>
  );
}

export function TextInput({
  label,
  hint,
  error,
  required = false,
  type = "text",
  disabled = false,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  type?: "text" | "email" | "password" | "number";
  disabled?: boolean;
}) {
  const id = useId();
  const describedBy = [hint && !error ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ") || undefined;
  return (
    <div className="ds-field">
      <label htmlFor={id}>
        {label}
        {required ? " (required)" : ""}
      </label>
      {hint && !error ? <p id={`${id}-hint`}>{hint}</p> : null}
      <input
        id={id}
        type={type}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      {error ? (
        <p id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export type Tone = "neutral" | "success" | "warning" | "danger" | "info";

export function StatusBadge({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  // Status is real text, so meaning never depends on color alone.
  return <span className={`ds-badge ds-badge--${tone}`}>{children}</span>;
}

export function Alert({
  tone = "info",
  dismissible = false,
  children,
}: {
  tone?: Exclude<Tone, "neutral">;
  dismissible?: boolean;
  children: React.ReactNode;
}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div className={`ds-alert ds-alert--${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <p>{children}</p>
      {dismissible ? (
        <Button variant="ghost" size="sm" onClick={() => setDismissed(true)}>
          Dismiss
        </Button>
      ) : null}
    </div>
  );
}

export function Switch({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      className="ds-switch"
      onClick={() => onChange(!checked)}
    >
      {label}: {checked ? "On" : "Off"}
    </button>
  );
}

export function ProgressBar({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  const percent = Math.round((value / max) * 100);
  return (
    <div className="ds-progress">
      <p>
        {label}: {percent}%
      </p>
      <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
}) {
  return (
    <nav aria-label="Pagination" className="ds-pagination">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </Button>
      <span aria-current="page">
        Page {page} of {totalPages}
      </span>
      <Button variant="secondary" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
