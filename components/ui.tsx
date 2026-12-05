"use client";
/**
 * Design-system primitives — Blueprint §7 tokens, §8 mockups.
 * Navy #0F2A44, teal #0E7C7B, accent #B3402E, gold #C9A227, Inter.
 */
import React from "react";

export function Card({ children, className = "", title, subtitle, action }: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <section className={`rounded-lg border border-line bg-white shadow-[0_1px_2px_rgba(15,42,68,0.06)] ${className}`}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-3.5">
          <div>
            {title && <h2 className="text-[15px] font-semibold text-navy">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[13px] text-slate-custom">{subtitle}</p>}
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
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal">{eyebrow}</p>
        <h1 className="mt-1 text-[26px] font-bold leading-tight text-navy">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-[14px] leading-relaxed text-slate-custom">{description}</p>}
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
    navy: "border-l-navy",
    teal: "border-l-teal",
    accent: "border-l-accent",
    gold: "border-l-gold",
    green: "border-l-green",
  };
  return (
    <div className={`rounded-lg border border-line border-l-4 ${tones[tone]} bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,42,68,0.06)]`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-custom">{label}</p>
      <p className="mt-1 text-[22px] font-bold leading-none text-navy">{value}</p>
      {sub && <p className="mt-1.5 text-[12px] leading-snug text-slate-custom">{sub}</p>}
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: {
  children: React.ReactNode;
  tone?: "neutral" | "teal" | "accent" | "gold" | "green" | "navy";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-navy-50 text-navy-700 border-line",
    teal: "bg-teal-100 text-teal-700 border-teal-200",
    accent: "bg-accent-100 text-accent border-accent/30",
    gold: "bg-gold-100 text-[#7a5f06] border-gold/40",
    green: "bg-green-100 text-green border-green/30",
    navy: "bg-navy text-white border-navy",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

/** "Verified evidence" vs "Illustrative assumption" label — the product's core distinction. */
export function EvidenceBadge({ kind }: { kind: "evidence" | "assumption" }) {
  return kind === "evidence" ? (
    <Badge tone="green">Verified evidence</Badge>
  ) : (
    <Badge tone="gold">Illustrative assumption</Badge>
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
    primary: "bg-navy text-white hover:bg-navy-800 disabled:bg-navy/40",
    secondary: "border border-line bg-white text-navy hover:bg-navy-50 disabled:text-slate-custom",
    danger: "bg-accent text-white hover:bg-accent/90 disabled:bg-accent/40",
    ghost: "text-teal hover:bg-teal-100 disabled:text-slate-custom",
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
      <span className="mb-1 block text-[12px] font-semibold text-navy-700">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-[12px] text-slate-custom">{hint}</span>}
      {error && <span className="mt-1 block text-[12px] font-medium text-accent">{error}</span>}
    </label>
  );
}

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
      className="w-full rounded-md border border-line bg-white px-3 py-2 text-[14px] text-navy outline-none focus:border-teal focus:ring-2 focus:ring-teal/20 disabled:bg-navy-50"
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
      className="w-full rounded-md border border-line bg-white px-3 py-2 text-[14px] text-navy outline-none focus:border-teal focus:ring-2 focus:ring-teal/20"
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
      className="w-full rounded-md border border-line bg-white px-3 py-2 text-[14px] text-navy outline-none focus:border-teal focus:ring-2 focus:ring-teal/20"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

/** Formula trace: formula, substituted values, result — every important output shows its working. */
export function FormulaTrace({ formula, substitution, result, note }: {
  formula: string;
  substitution: string;
  result: string;
  note?: string;
}) {
  return (
    <div className="mt-3 rounded-md bg-navy-50 px-3.5 py-3 text-[13px] leading-relaxed">
      <p className="font-semibold text-navy">{formula}</p>
      <p className="mt-0.5 text-navy-700">{substitution}</p>
      <p className="mt-0.5 font-bold text-teal-700">= {result}</p>
      {note && <p className="mt-1 text-[12px] text-slate-custom">{note}</p>}
    </div>
  );
}

export function Callout({ tone = "info", title, children }: {
  tone?: "info" | "warning" | "danger" | "success";
  title: string;
  children: React.ReactNode;
}) {
  const tones: Record<string, string> = {
    info: "border-teal/40 bg-teal-100 text-navy",
    warning: "border-gold/50 bg-gold-100 text-navy",
    danger: "border-accent/40 bg-accent-100 text-navy",
    success: "border-green/40 bg-green-100 text-navy",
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
      <table className="w-full border-collapse text-[13px]">
        {caption && <caption className="pb-2 text-left text-[12px] text-slate-custom">{caption}</caption>}
        <thead>
          <tr className="border-b border-line text-left">
            {headers.map((h, i) => (
              <th key={i} scope="col" className={`px-3 py-2 font-semibold text-navy-700 ${i === 0 ? "pl-0" : ""} ${i > 0 ? "text-right" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-navy-100 last:border-0 hover:bg-navy-50/60">
              {r.map((c, j) => (
                <td key={j} className={`px-3 py-2 ${j === 0 ? "pl-0 font-medium text-navy" : "text-right text-navy-700 tabular-nums"}`}>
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
