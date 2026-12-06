import type { Metadata } from "next";
import "./globals.css";
import { StudyProvider } from "@/lib/store";
import { LocaleProvider } from "@/lib/i18n";
import { Shell } from "@/components/shell";

export const metadata: Metadata = {
  title: "Smart Academy — Feasibility Study Platform",
  description:
    "Interactive feasibility study for the proposed Smart Academy educational business: market, financial, scheduling, location and risk analysis with traceable mathematics.",
};

/*
 * FONT DECISION (bilingual redesign, Dec 2026): IBM Plex Sans Arabic +
 * Inter are loaded from the Google Fonts CDN via <link>, NOT via
 * next/font/google self-hosting. Self-hosted fonts are woff2 binaries, and
 * the GitHub connector push used to publish this repo is text-only — it
 * cannot publish binary files to Pages, so the live site would silently
 * fall back to system fonts. The CDN link guarantees the live site
 * actually gets the fonts. Font stack (globals.css): Arabic 'IBM Plex Sans
 * Arabic' first, Latin 'Inter', then system fallbacks. Never apply
 * negative letter-spacing to Arabic text.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* App Router: <link> in the root layout <head> applies to every
            page. The no-page-custom-font rule is a pages-router rule and
            does not apply here. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <StudyProvider>
          <LocaleProvider>
            <Shell>{children}</Shell>
          </LocaleProvider>
        </StudyProvider>
      </body>
    </html>
  );
}
