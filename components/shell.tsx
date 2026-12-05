"use client";
/**
 * Application shell — Blueprint §8 navigation hierarchy.
 * Sidebar groups the 14 screens under the nine principal modules.
 */
import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, TrendingUp, Wrench, Calculator, GitCompareArrows,
  MapPin, Sigma, CalendarRange, BarChart3, Share2, Gauge, Timer,
  ShieldAlert, FileText, GraduationCap, Download, Upload, RotateCcw,
} from "lucide-react";
import { useStudy } from "@/lib/store";

const NAV: { group: string; items: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[] }[] = [
  { group: "Study", items: [
    { href: "/overview", label: "Executive Overview", icon: LayoutDashboard },
  ]},
  { group: "Feasibility", items: [
    { href: "/market", label: "Market Feasibility", icon: TrendingUp },
    { href: "/technical", label: "Technical & Ops", icon: Wrench },
  ]},
  { group: "Financial", items: [
    { href: "/financial", label: "Financial Feasibility", icon: Calculator },
    { href: "/scenarios", label: "Scenario Comparison", icon: GitCompareArrows },
  ]},
  { group: "Location & Cost", items: [
    { href: "/location", label: "Location Comparison", icon: MapPin },
    { href: "/nonlinear", label: "Nonlinear Cost Analysis", icon: Sigma },
  ]},
  { group: "Scheduling", items: [
    { href: "/scheduling", label: "Scheduling Studio", icon: CalendarRange },
    { href: "/gantt", label: "Gantt Chart", icon: BarChart3 },
    { href: "/network", label: "Network Diagram", icon: Share2 },
    { href: "/pert", label: "PERT Analysis", icon: Gauge },
    { href: "/crashing", label: "Time Crashing", icon: Timer },
  ]},
  { group: "Assurance", items: [
    { href: "/risk", label: "Risk Analysis", icon: ShieldAlert },
    { href: "/report", label: "Final Feasibility Report", icon: FileText },
  ]},
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { study, setStudy, exportJSON, importJSON, resetToBaseline } = useStudy();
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
        setImportError(result.ok ? null : (result.error ?? "Import failed."));
      })
      .catch(() => setImportError("Could not read the file."));
  };

  const handleReset = (): void => {
    if (
      window.confirm(
        "Reset the study to the approved v1.1 baseline? All edits — scenarios, activities, risks and gate changes — will be lost.",
      )
    ) {
      resetToBaseline();
    }
  };

  return (
    <div className="flex min-h-screen">
      <aside className="no-print fixed inset-y-0 left-0 z-20 flex w-64 flex-col bg-navy text-white max-lg:hidden">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-teal text-white">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[14px] font-bold leading-tight tracking-wide">SMART ACADEMY</p>
            <p className="text-[11px] text-white/60">Feasibility Platform · v1.1</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {NAV.map((group) => (
            <div key={group.group} className="mb-4">
              <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">{group.group}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href || (item.href === "/overview" && pathname === "/");
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                          isActive ? "bg-teal text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 px-4 py-3.5 text-[12px]">
          <label htmlFor="scenario-switch" className="mb-1 block font-semibold text-white/60">Active scenario</label>
          <select
            id="scenario-switch"
            value={study.activeScenarioId}
            onChange={(e) => setStudy((s) => ({ ...s, activeScenarioId: e.target.value }))}
            className="w-full rounded-md border border-white/20 bg-navy-800 px-2.5 py-2 text-[13px] font-semibold text-white outline-none focus:border-teal"
          >
            {study.scenarios.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <p className="mt-2.5 leading-relaxed text-white/55">
            Validation gates: {gatesPassed} / {study.gates.length} passed or accepted
          </p>
          <p className="mt-1 inline-block rounded bg-gold/20 px-2 py-0.5 font-semibold text-gold">
            DRAFT — assumptions unvalidated
          </p>
          <div className="mt-3 border-t border-white/10 pt-3">
            <p className="mb-2 font-semibold text-white/60">Study file</p>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={exportJSON}
                className="flex items-center justify-center gap-2 rounded-md bg-white/10 px-2.5 py-1.5 text-[12px] font-semibold text-white/90 transition-colors hover:bg-white/20"
              >
                <Download className="h-3.5 w-3.5" /> Export study (JSON)
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-md bg-white/10 px-2.5 py-1.5 text-[12px] font-semibold text-white/90 transition-colors hover:bg-white/20"
              >
                <Upload className="h-3.5 w-3.5" /> Import study (JSON)
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center justify-center gap-2 rounded-md bg-white/5 px-2.5 py-1.5 text-[12px] font-semibold text-white/70 transition-colors hover:bg-white/15 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset to baseline
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label="Import study JSON file"
              onChange={(e) => {
                handleImportFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            {importError && (
              <p role="alert" className="mt-2 text-[12px] font-medium leading-snug text-red-300">
                {importError}
              </p>
            )}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="no-print sticky top-0 z-10 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex items-center justify-between gap-3 px-5 py-3 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-navy text-white lg:hidden">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-navy">{study.title}</p>
                <p className="text-[12px] text-slate-custom">
                  {active ? `${active.name} scenario` : ""} · All figures recompute live from the assumption store
                </p>
              </div>
            </div>
            <nav className="flex items-center gap-1 overflow-x-auto lg:hidden" aria-label="Mobile navigation">
              {NAV.flatMap((g) => g.items).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-[12px] font-semibold ${
                    pathname === item.href ? "bg-teal text-white" : "text-navy-700 hover:bg-navy-50"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <span className="hidden shrink-0 rounded-full border border-gold/50 bg-gold-100 px-3 py-1 text-[12px] font-semibold text-[#7a5f06] md:inline-block">
              DRAFT — assumptions unvalidated
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6 lg:px-8">{children}</main>
        <footer className="no-print border-t border-line px-5 py-4 text-center text-[12px] text-slate-custom lg:px-8">
          Smart Academy — Interactive Feasibility Study Platform · Blueprint v1.1 · Operating profit is pre-tax, pre-depreciation · Market facts are sourced (S1–S8); all other figures are editable assumptions.
        </footer>
      </div>
    </div>
  );
}
