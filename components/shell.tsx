"use client";
/**
 * Application shell — "Quiet Precision" redesign (bilingual, Dec 2026).
 * Compact, quiet navigation grouped by module; restrained lucide icons
 * with no coloured icon containers; active indicator on the logical side
 * (border-inline-start) so it flips with dir. The sidebar sits on the
 * inline-start side — right in RTL, left in LTR — via `start-0` and
 * `ps-64`, not via mirrored markup.
 *
 * All visible strings come from the dictionaries (useLocale). Export /
 * import / reset behaviour and store wiring are unchanged from v1.1.
 */
import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, TrendingUp, Wrench, Calculator, GitCompareArrows,
  MapPin, Sigma, CalendarRange, BarChart3, Share2, Gauge, Timer,
  ShieldAlert, FileText, GraduationCap, Download, Upload, RotateCcw,
  Languages,
} from "lucide-react";
import { useStudy } from "@/lib/store";
import { useLocale, type Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/types";

type NavGroupKey = keyof Dict["nav"]["groups"];
type NavItemKey = keyof Dict["nav"]["items"];

const NAV: { group: NavGroupKey; items: { href: string; key: NavItemKey; icon: React.ComponentType<{ className?: string }> }[] }[] = [
  { group: "study", items: [
    { href: "/overview", key: "overview", icon: LayoutDashboard },
  ]},
  { group: "feasibility", items: [
    { href: "/market", key: "market", icon: TrendingUp },
    { href: "/technical", key: "technical", icon: Wrench },
  ]},
  { group: "financial", items: [
    { href: "/financial", key: "financial", icon: Calculator },
    { href: "/scenarios", key: "scenarios", icon: GitCompareArrows },
  ]},
  { group: "locationCost", items: [
    { href: "/location", key: "location", icon: MapPin },
    { href: "/nonlinear", key: "nonlinear", icon: Sigma },
  ]},
  { group: "scheduling", items: [
    { href: "/scheduling", key: "scheduling", icon: CalendarRange },
    { href: "/gantt", key: "gantt", icon: BarChart3 },
    { href: "/network", key: "network", icon: Share2 },
    { href: "/pert", key: "pert", icon: Gauge },
    { href: "/crashing", key: "crashing", icon: Timer },
  ]},
  { group: "assurance", items: [
    { href: "/risk", key: "risk", icon: ShieldAlert },
    { href: "/report", key: "report", icon: FileText },
  ]},
];

/** العربية | English segmented switcher — shown in the header so it is
 *  easy to find in both locales and on small screens. */
function LanguageSwitcher() {
  const { locale, setLocale, t } = useLocale();
  const options: { value: Locale; label: string }[] = [
    { value: "ar", label: t.common.languageAr },
    { value: "en", label: t.common.languageEn },
  ];
  return (
    <div
      className="flex shrink-0 items-center rounded-md border border-border bg-surface p-0.5"
      role="group"
      aria-label={t.common.languageLabel}
    >
      <Languages className="ms-1.5 h-3.5 w-3.5 shrink-0 text-muted" aria-hidden />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => setLocale(o.value)}
          aria-pressed={locale === o.value}
          lang={o.value}
          className={`rounded px-2.5 py-1 text-caption font-semibold transition-colors ${
            locale === o.value ? "bg-primary text-white" : "text-muted hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { study, setStudy, exportJSON, importJSON, resetToBaseline } = useStudy();
  const { t } = useLocale();
  const active = study.scenarios.find((s) => s.id === study.activeScenarioId) ?? study.scenarios[0];
  const gatesPassed = study.gates.filter((g) => g.status !== "pending").length;
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportFile = (file: File | undefined): void => {
    if (!file) return;
    file
      .text()
      .then((text) => {
        const result = importJSON(text);
        setImportError(
          result.ok
            ? null
            : result.error === "invalid"
              ? t.common.importErrorInvalid
              : result.error === "json"
                ? t.common.importErrorJson
                : t.common.importErrorGeneric,
        );
      })
      .catch(() => setImportError(t.common.importErrorRead));
  };

  const handleReset = (): void => {
    if (window.confirm(t.common.resetConfirm)) {
      resetToBaseline();
    }
  };

  return (
    <div className="flex min-h-screen">
      <aside className="no-print fixed inset-y-0 start-0 z-20 flex w-64 flex-col border-e border-border bg-surface max-lg:hidden">
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
          <GraduationCap className="h-5 w-5 shrink-0 text-primary" aria-hidden />
          <div>
            <p className="text-[14px] font-bold leading-tight text-ink">{t.common.appName}</p>
            <p className="text-caption text-muted">{t.common.appSubtitle}</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label={t.common.mainNavLabel}>
          {NAV.map((group) => (
            <div key={group.group} className="mb-4">
              <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase text-muted ltr:tracking-[0.16em]">{t.nav.groups[group.group]}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href || (item.href === "/overview" && pathname === "/");
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-2.5 rounded-md border-s-2 px-2.5 py-2 text-[13px] font-medium transition-colors ${
                          isActive
                            ? "border-s-primary bg-primary-50 text-primary"
                            : "border-s-transparent text-ink-soft hover:bg-bg hover:text-ink"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden />
                        {t.nav.items[item.key]}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-border px-4 py-3.5 text-[12px]">
          <label htmlFor="scenario-switch" className="mb-1 block font-semibold text-muted">{t.common.activeScenario}</label>
          <select
            id="scenario-switch"
            value={study.activeScenarioId}
            onChange={(e) => setStudy((s) => ({ ...s, activeScenarioId: e.target.value }))}
            className="w-full rounded-md border border-border bg-surface px-2.5 py-2 text-[13px] font-semibold text-ink outline-none focus:border-primary"
          >
            {study.scenarios.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <p className="mt-2.5 leading-relaxed text-muted">
            {t.common.gatesStatus(gatesPassed, study.gates.length)}
          </p>
          <p className="mt-1 inline-block rounded border border-warning-border bg-warning-bg px-2 py-0.5 font-semibold text-warning">
            {t.common.draftBadge}
          </p>
          <div className="mt-3 border-t border-border pt-3">
            <p className="mb-2 font-semibold text-muted">{t.common.studyFile}</p>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={exportJSON}
                className="flex items-center justify-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] font-semibold text-ink transition-colors hover:bg-bg"
              >
                <Download className="h-3.5 w-3.5" aria-hidden /> {t.common.exportStudy}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] font-semibold text-ink transition-colors hover:bg-bg"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden /> {t.common.importStudy}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center justify-center gap-2 rounded-md px-2.5 py-1.5 text-[12px] font-semibold text-muted transition-colors hover:bg-bg hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden /> {t.common.resetBaseline}
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label={t.common.importFileLabel}
              onChange={(e) => {
                handleImportFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            {importError && (
              <p role="alert" className="mt-2 text-[12px] font-medium leading-snug text-danger">
                {importError}
              </p>
            )}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:ps-64">
        <header className="no-print sticky top-0 z-10 border-b border-border bg-surface">
          <div className="flex items-center justify-between gap-3 px-5 py-3 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <GraduationCap className="h-5 w-5 shrink-0 text-primary lg:hidden" aria-hidden />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-ink">{study.title}</p>
                <p className="text-[12px] text-muted">
                  {active ? t.common.scenarioLabel(active.name) : ""} · {t.common.headerSubtitle}
                </p>
              </div>
            </div>
            <nav className="flex items-center gap-1 overflow-x-auto lg:hidden" aria-label={t.common.mobileNavLabel}>
              {NAV.flatMap((g) => g.items).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-[12px] font-semibold ${
                    pathname === item.href ? "bg-primary text-white" : "text-ink-soft hover:bg-bg"
                  }`}
                >
                  {t.nav.items[item.key]}
                </Link>
              ))}
            </nav>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden rounded border border-warning-border bg-warning-bg px-3 py-1 text-[12px] font-semibold text-warning md:inline-block">
                {t.common.draftBadge}
              </span>
              <LanguageSwitcher />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6 lg:px-8">{children}</main>
        <footer className="no-print border-t border-border px-5 py-4 text-center text-[12px] text-muted lg:px-8">
          {t.common.footerNote}
        </footer>
      </div>
    </div>
  );
}
