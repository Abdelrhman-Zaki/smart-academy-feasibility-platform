"use client";
/**
 * Design-system primitives — "Quiet Precision" (bilingual redesign, Dec 2026).
 * Restrained palette (primary #2855A6, ink #172033, muted #667085,
 * background #F7F8FA, surface #FFFFFF, border #E5E7EB), no gradients, no
 * shadows beyond a hairline border, small consistent radii, logical CSS
 * properties so RTL/LTR flips structurally.
 *
 * The exported API is unchanged (same component names and props) so the
 * not-yet-redesigned screens keep working. All visible strings come from
 * the dictionaries via useLocale() — no hardcoded text.
 */
import React from "react";
import { useLocale } from "@/lib/i18n";

/**
 * Explicit LTR context for formulas, math, identifiers and URLs embedded
 * in RTL text. `unicode-bidi: isolate` keeps the bidi algorithm from
 * reordering the wrapped content with its surroundings.
 */
export function Ltr({ children, className = "" }: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span dir="ltr" style={{ unicodeBidi: "isolate" }} className={className}>
      {children}
    </span>
  );
}

/** A math expression, always rendered in an explicit LTR context. */
export function Formula({ children, className = "" }: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Ltr className={`tnum ${className}`}>{children}</Ltr>
  );
}

export function Card({ children, className = "", title, subtitle, action }: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <section className={`rounded-lg border border-border bg-surface ${className}`}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-3.5">
          <div>
            {title && <h2 className="text-subsection text-ink">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-supporting text-muted">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}

export function PageHeader({ eyebrow, title, description, actions }: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {/* Letter-spacing only in LTR: it breaks Arabic letter joining. */}
        <p className="text-caption font-semibold uppercase text-primary ltr:tracking-[0.14em]">{eyebrow}</p>
        <h1 className="mt-1 text-title text-ink">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-body text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Kpi({ label, value, sub, tone = "navy" }: {
  label: string;
  value: string;
  sub?: string;
  tone?: "navy" | "teal" | "accent" | "gold" | "green";
}) {
  const tones: Record<string, string> = {
    navy: "border-s-primary",
    teal: "border-s-teal",
    accent: "border-s-danger",
    gold: "border-s-warning",
    green: "border-s-success",
  };
  return (
    <div className={`rounded-lg border border-border border-s-4 ${tones[tone]} bg-surface px-4 py-3`}>
      <p className="text-label uppercase text-muted ltr:tracking-[0.1em]">{label}</p>
      <p className="tnum mt-1 text-[22px] font-bold leading-none text-ink">{value}</p>
      {sub && <p className="mt-1.5 text-caption leading-snug text-muted">{sub}</p>}
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: {
  children: React.ReactNode;
  tone?: "neutral" | "teal" | "accent" | "gold" | "green" | "navy";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-bg text-ink-soft border-border",
    teal: "bg-teal-100 text-teal-700 border-teal-200",
    accent: "bg-danger-bg text-danger border-danger-border",
    gold: "bg-warning-bg text-warning border-warning-border",
    green: "bg-success-bg text-success border-success-border",
    navy: "bg-primary text-white border-primary",
  };
  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 text-caption font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

/** "Verified evidence" vs "Illustrative assumption" label — the product's core distinction. */
export function EvidenceBadge({ kind }: { kind: "evidence" | "assumption" }) {
  const { t } = useLocale();
  return kind === "evidence" ? (
    <Badge tone="green">{t.common.evidence}</Badge>
  ) : (
    <Badge tone="gold">{t.common.assumption}</Badge>
  );
}

export function Button({ children, onClick, variant = "primary", type = "button", disabled, className = "" }: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  const variants: Record<string, string> = {
    primary: "bg-primary text-white hover:bg-primary-700 disabled:bg-primary/40",
    secondary: "border border-border bg-surface text-ink hover:bg-bg disabled:text-muted",
    danger: "bg-danger text-white hover:bg-danger/90 disabled:bg-danger/40",
    ghost: "text-primary hover:bg-primary-50 disabled:text-muted",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Field({ label, hint, error, children }: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-label text-ink-soft">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-caption text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-caption font-medium text-danger">{error}</span>}
    </label>
  );
}

const inputClass =
  "w-full rounded-md border border-border bg-surface px-3 py-2 text-body text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:bg-bg";

export function NumberInput({ value, onChange, min, max, step, disabled, ariaLabel }: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <input
      type="number"
      aria-label={ariaLabel}
      value={Number.isFinite(value) ? value : ""}
      min={min}
      max={max}
      step={step ?? 1}
      disabled={disabled}
      onChange={(e) => {
        const v = e.target.value === "" ? 0 : Number(e.target.value);
        if (Number.isFinite(v)) onChange(v);
      }}
      className={inputClass}
    />
  );
}

export function TextInput({ value, onChange, placeholder, ariaLabel }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  ariaLabel: string;
}) {
  return (
    <input
      type="text"
      aria-label={ariaLabel}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={inputClass}
    />
  );
}

export function Select({ value, onChange, options, ariaLabel }: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  ariaLabel: string;
}) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={inputClass}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

/** Formula trace: formula, substituted values, result — every important output shows its working. */
export function FormulaTrace({ label, formula, substitution, result, note }: {
  label?: string;
  formula: string;
  substitution: string;
  result: string;
  note?: string;
}) {
  return (
    <div className="mt-3 rounded-md bg-primary-50 px-3.5 py-3 text-[13px] leading-relaxed">
      {label && <p className="font-semibold text-ink">{label}</p>}
      <p className="font-semibold text-ink"><Formula>{formula}</Formula></p>
      <p className="mt-0.5 text-ink-soft"><Formula>{substitution}</Formula></p>
      <p className="mt-0.5 font-bold text-primary-700"><Formula>= {result}</Formula></p>
      {note && <p className="mt-1 text-caption text-muted">{note}</p>}
    </div>
  );
}

export function Callout({ tone = "info", title, children }: {
  tone?: "info" | "warning" | "danger" | "success";
  title: string;
  children: React.ReactNode;
}) {
  const tones: Record<string, string> = {
    info: "border-primary-100 bg-primary-50 text-ink",
    warning: "border-warning-border bg-warning-bg text-ink",
    danger: "border-danger-border bg-danger-bg text-ink",
    success: "border-success-border bg-success-bg text-ink",
  };
  return (
    <div className={`rounded-md border px-4 py-3 text-[13px] leading-relaxed ${tones[tone]}`}>
      <p className="font-semibold">{title}</p>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}

export function DataTable({ headers, rows, caption }: {
  headers: string[];
  rows: React.ReactNode[][];
  caption?: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-table">
        {caption && <caption className="pb-2 text-start text-caption text-muted">{caption}</caption>}
        <thead>
          <tr className="border-b border-border text-start">
            {headers.map((h, i) => (
              <th key={i} scope="col" className={`px-3 py-2 font-semibold text-ink-soft ${i === 0 ? "ps-0" : ""} ${i > 0 ? "text-end" : "text-start"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border last:border-0 hover:bg-bg">
              {r.map((c, j) => (
                <td key={j} className={`px-3 py-2 ${j === 0 ? "ps-0 font-medium text-ink" : "tnum text-end text-ink-soft"}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
