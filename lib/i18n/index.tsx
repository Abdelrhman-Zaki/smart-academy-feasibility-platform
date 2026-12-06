"use client";
/**
 * i18n entry point — custom React-context i18n (no next-intl).
 *
 * Why custom: the app is a static export for GitHub Pages — no server
 * components, no locale routing, no middleware. The locale is a field on
 * the study state (lib/store.tsx), so it persists in localStorage with the
 * rest of the study and switching locale never touches any other state.
 *
 * HOW SCREEN WORKSTREAMS ADD A NAMESPACE
 *   1. Create lib/i18n/dict/<name>.ts exporting `<name>En` and
 *      `<name>Ar: typeof <name>En` (see lib/i18n/dict/common.ts).
 *   2. Import it here and add it to both `en` and `ar` in `dictionaries`.
 *   3. Use it via `const { t } = useLocale()` as `t.<name>.<key>`.
 * `Dict` is derived from the merged English dictionary, so a missing
 * Arabic key is a compile error, not a runtime surprise.
 *
 * FORMATTING: all numbers, currency, percentages and dates go through
 * Intl with `ar-EG` / `en-US`. The underlying values are identical in
 * both locales — only their rendering changes. EGP is always rendered as
 * a currency (ج.م. in Arabic, EGP in English), never as a bare number.
 */
import React, { createContext, useContext, useEffect, useMemo } from "react";
import { useStudy } from "@/lib/store";
import { DEFAULT_LOCALE, directionOf, type Direction, type Locale } from "@/lib/i18n/types";
import { commonAr, commonEn } from "@/lib/i18n/dict/common";
import { navAr, navEn } from "@/lib/i18n/dict/nav";
import { academicAr, academicEn } from "@/lib/i18n/dict/academic";
import { businessAr, businessEn } from "@/lib/i18n/dict/business";
import { riskReportAr, riskReportEn } from "@/lib/i18n/dict/riskReport";

export type { Locale, Direction } from "@/lib/i18n/types";
export { DEFAULT_LOCALE } from "@/lib/i18n/types";

/** All namespaces merged into one typed dictionary per locale. */
export const dictionaries = {
  en: { common: commonEn, nav: navEn, business: businessEn, academic: academicEn, riskReport: riskReportEn },
  ar: { common: commonAr, nav: navAr, business: businessAr, academic: academicAr, riskReport: riskReportAr },
} as const;

export type Dict = (typeof dictionaries)["en"];

const LOCALE_TAG: Record<Locale, string> = { ar: "ar-EG", en: "en-US" };

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** The dictionary for the current locale. */
  t: Dict;
  dir: Direction;
  /** Locale-aware number, e.g. 1,234.5 / ١٬٢٣٤٫٥ */
  formatNumber: (value: number, decimals?: number) => string;
  /** EGP currency, e.g. "EGP 1,234" / "١٬٢٣٤ ج.م." */
  formatCurrencyEGP: (value: number, decimals?: number) => string;
  /** Fraction → percent, e.g. 0.125 → "12.5%" / "١٢٫٥٪" */
  formatPercent: (value: number, decimals?: number) => string;
  /** ISO date string → locale date, e.g. "5 Dec 2026" / "٥ ديسمبر ٢٠٢٦" */
  formatDate: (value: string | Date) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

/**
 * Reads the locale from the study store and writes it back through the
 * same `setStudy` path as every other edit, so a locale switch is just a
 * state update: no scenario, input or gate is touched. Also keeps
 * document.documentElement lang/dir in sync with the locale.
 *
 * Must be rendered inside <StudyProvider> (see app/layout.tsx).
 */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const { study, setStudy } = useStudy();
  const locale: Locale = study.locale ?? DEFAULT_LOCALE;

  const setLocale = useMemo(
    () => (next: Locale) => {
      setStudy((prev) => ({ ...prev, locale: next }));
    },
    [setStudy],
  );

  // Writes to the DOM only (documentElement lang/dir), not to React state.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = directionOf(locale);
  }, [locale]);

  const value = useMemo<LocaleContextValue>(() => {
    const tag = LOCALE_TAG[locale];
    const number = (value: number, decimals = 0) =>
      new Intl.NumberFormat(tag, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(value);
    return {
      locale,
      setLocale,
      t: dictionaries[locale],
      dir: directionOf(locale),
      formatNumber: number,
      formatCurrencyEGP: (value: number, decimals = 0) =>
        new Intl.NumberFormat(tag, {
          style: "currency",
          currency: "EGP",
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(value),
      formatPercent: (value: number, decimals = 1) =>
        new Intl.NumberFormat(tag, {
          style: "percent",
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(value),
      formatDate: (value: string | Date) =>
        new Intl.DateTimeFormat(tag, { dateStyle: "medium" }).format(
          typeof value === "string" ? new Date(value) : value,
        ),
    };
  }, [locale, setLocale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside <LocaleProvider>");
  return ctx;
}
