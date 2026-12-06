/**
 * i18n types — Smart Academy Feasibility Study Platform.
 *
 * Custom React-context i18n (no next-intl): the app is a static export for
 * GitHub Pages, so there is no locale routing and no server component that
 * could resolve a locale. The locale is part of the study state
 * (lib/store.tsx) and therefore persists with it.
 */
export type Locale = "ar" | "en";

/** "rtl" for Arabic, "ltr" for English. */
export type Direction = "rtl" | "ltr";

export function directionOf(locale: Locale): Direction {
  return locale === "ar" ? "rtl" : "ltr";
}

export function isLocale(value: unknown): value is Locale {
  return value === "ar" || value === "en";
}

/** The default locale of the platform. Arabic first: the study, the
 *  lectures it is based on, and its owner all work in Arabic. */
export const DEFAULT_LOCALE: Locale = "ar";
