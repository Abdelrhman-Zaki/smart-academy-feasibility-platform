# Implementation Report — Smart Academy Feasibility Study Platform

**Date:** 5 December 2026
**Scope:** Full implementation of the interactive feasibility-study platform authorised 5 Dec 2026, from Blueprint v1.1 (74 pages) and the v1.1 financial-model workbook (14 sheets).
**Status:** Built, tested and verified locally. **Not yet pushed to GitHub** — the remote does not exist until the owner authorises the GitHub connection (see §9).

## 1. Summary

A Next.js 16 application that turns the v1.1 blueprint and workbook into a live, editable feasibility study. Every figure on every screen is computed at runtime from a single assumption store by pure-TypeScript calculation engines; nothing calculated is hardcoded. The recommendation stays **CONDITIONALLY FEASIBLE**, with a DRAFT watermark until all five validation gates (G-1–G-5) pass or are explicitly accepted by the owner.

- **14 screens** (Overview, Market, Technical & Ops, Financial Simulator, Scenario Comparison, Location, Nonlinear Cost, Scheduling Studio, Gantt, Network Diagram, PERT, Time Crashing, Risk Analysis, Final Report) plus a shared shell (scenario switcher, study export/import/reset).
- **129 Vitest assertions** covering the workbook's FIN / PM / LOC / NL test cases — all passing.
- **Production build succeeds**; all 14 screens render with **zero console errors**; screenshots of every screen and a 19-page sample PDF of the report are in `reports/samples/`.
- **Three defects were found and fixed in QA** (ESLint React 19 hooks errors, a report-page hydration error, a clipped network diagram, and charts whose entrance animation left lines invisible in screenshots/PDFs). Details in §7.

## 2. Modules delivered

| Module | Screen(s) | What it does |
| --- | --- | --- |
| 1 Executive Overview | `/overview` | Live KPIs for the active scenario (investment, revenue, costs, profit, break-even, ROI, payback, project duration, top risks, gates), 36-month profit + cumulative-cash chart, 3-year summary, evidence-vs-assumption badges |
| 2 Market Feasibility | `/market` | Market-size range USD 309m–1,182m by definition (never one picked number), S1–S8 source register, segments, competitor table (verified names only, financials marked "Not verified"), SWOT, bottom-up demand model defaulting to 220 enrolments/month |
| 3 Technical & Operational | `/technical` | Infrastructure checklist, hosting/software/hardware costs, HR table whose role total **is** the active scenario's `fixedStaff` (editing a role updates the financial model), five workflows with owner + failure point |
| 4 Financial Feasibility | `/financial` | Editable inputs for the active scenario with validation; formula traces for every output; investment separation (business I₀ EGP 825,000 vs platform budget EGP 420,000); sensitivity table ±10%; monthly model at x = 0/50/103/150/220/330/400 |
| 5 Scenario Comparison | `/scenarios` | Three independently editable scenarios, duplicate, reset-to-baseline, set-active; comparison table + profit chart; payback from each scenario's own cash flow |
| 6 Location | `/location` | Business site comparison (editable, add/delete, trip-volume crossover), Lecture 6 classroom (exact + rounded-coefficient crossovers, D3 note), taxi panel (board vs corrected values, D4 note) |
| 7 Scheduling Studio | `/scheduling` | Activity manager (create/edit/delete, validation naming the activity), CPM table + all critical paths, Lecture 1 & 2 view-only panels |
| 7 Gantt | `/gantt` | SVG Gantt generated from CPM output (critical teal bars, slack as dashed extensions, dependency connectors), A–K / Lecture 1 toggle |
| 7 Network Diagram | `/network` | SVG network layered by topological depth from CPM output, critical path highlighted, A–K / Lecture 1 / Lecture 2 toggle |
| 8 PERT | `/pert` | Editable To/Tm/Tp, te/σ/σ² table, critical-path statistics, target-duration Z-score + probability, multi-path warning, Lecture 3 Ex 1 (88%) and Ex 2 (≈98%, labelled derived) |
| 9 Time Crashing | `/crashing` | Benefit-per-day input (OD-09, illustrative), step-through simulation, economic-optimum banner, "crash anyway" loss callout, Lecture 4 panel with **both** 17-day economic stop and 15-day technical minimum (E-01) |
| 9 Risk Analysis | `/risk` | Editable risk register, interactive 5×5 matrix (click to filter), band counts, high-risk readiness gate |
| 10 Nonlinear Cost | `/nonlinear` | Coefficient/price/shutdown editor, answers table, cost/revenue/profit + MC/AVC/ATC curves, derivation panel (π″(3) = −10, E-02), "Load Lecture 5 example" |
| 11 Final Report | `/report` | Frozen snapshot (scenario, generated time, "figures frozen at export"), all sections, gate controls, DRAFT watermark until all gates are non-pending, print-to-PDF via the print stylesheet |

Persistence: versioned JSON in localStorage (`sa-feasibility-study-v1`), export/import/reset from the sidebar; corrupt saved data falls back to the approved baseline.

## 3. Architecture

- **Stack:** Next.js 16.5 (App Router), React 19, strict TypeScript (`noUncheckedIndexedAccess`), Tailwind v4.3.5, Vitest 5.1.2, Recharts 3.11.3, lucide-react. Node 24, npm 10.
- **Layout:** `app/` routes (all interactive pages are client components); `components/ui.tsx` (design primitives + tokens: navy #0F2A44, teal #0E7C7B, accent #B3402E, gold #C9A227); `components/shell.tsx` (sidebar nav, scenario switcher, study file controls); `components/charts.tsx` (shared Recharts charts); `components/scheduling-charts.tsx` (CPM table, SVG Gantt, SVG network).
- **State:** `lib/store.tsx` — React context + `useState`, immutable updates via `setStudy(updater)`, versioned schema, JSON export/import, reset to baseline. No backend, no database, no authentication (single-user analytical tool, per ADR-0001/ADR-0003).
- **Data:** `lib/data/baseline.ts` — all v1.1 values (3 scenarios, A–K activities with PERT + crash data, investment + platform-budget breakdowns, location sites, L6 sites, taxi, risks R-01–R-08, gates G-1–G-5, sources S1–S8, market range). `lib/data/classroom.ts` — Lecture 1–4 datasets transcribed from the workbook.
- **Engines:** `lib/engines/` — pure TypeScript, no React, no `any`. See §4.

## 4. Calculation engines

| Engine | API (selected) | Tests |
| --- | --- | --- |
| `finance.ts` | `variableCostPerEnrolment`, `contributionPerEnrolment`, `breakEven` (continuous + threshold + revenue), `monthlyCashFlow` (36 mo from −I₀), `yearlySummary`, `paybackMonths`, `simpleNetROI`, `grossRatio`, `sensitivity`, `validateFinancialInputs` | 34 |
| `scheduling.ts` | `validateActivities` (8 error codes incl. cycle naming), `computeCPM` (all critical paths), `computePERT` (te/σ, Z, probability), `crashOneDay` (exact branch-and-bound hitting set), `simulateCrashing` (technical minimum + economic optimum separately) | 37 |
| `location.ts` | `businessSiteTotals`, `compareBusinessSites`, `businessCrossover`, `classroomSiteTotals`, `classroomCrossover` (exact + rounded coefficients), `taxiAnalysis` | 18 |
| `nonlinear.ts` | `evaluate`, `findOptimum` (analytic roots, 2nd-derivative test), `minAVC`, `breakEvenVolumes`, `lossAt`, `secondDerivativeProfit`, `secondDerivativeCost` | 25 |
| `risk.ts` | `riskScore`, `riskSummary`, `matrixCounts` (5×5), `validateRiskItem` | 15 |

**Total: 129/129 pass.** The engines reproduce the workbook's FIN-01–14, PM-01–08, LOC-01–06 and NL-01–03 cases, including edge cases (zero volume → unit cost null, never Infinity; zero contribution → no break-even; cycle/missing-predecessor/invalid-PERT-order rejection).

## 5. Academic coverage (Lectures 1–6)

| Lecture | Content in the platform | Verified values |
| --- | --- | --- |
| L1 — bank branch | Scheduling Studio + Gantt + Network (view-only) | 20 wks, critical a–d–g, slacks b 6, c 6, e 2, f 2 |
| L2 — CPM | Scheduling Studio + Network (view-only) | 33 wks, critical A–C–D–I–J, slacks B 3, E/F 16, G/H/K 13 |
| L3 — PERT | PERT page | Ex 1: critical te 24.50, P(≤26 wks) = 88%; Ex 2: te 18.17 d, P(≤20 d) ≈ 98% (labelled derived, not a board value) |
| L4 — crashing | Crashing page | 20→19→18→17, cost $1,700, benefit $3,000, net +$1,300; **technical minimum 15 d** (E-01, both shown) |
| L5 — nonlinear | Nonlinear page | C(x) = 10 + 9x − 4x² + x³, x\* = 3, max profit 8, min AVC 5 at x = 2, π″(3) = −10 (E-02) |
| L6 — sites + taxi | Location page | Site A $364,000 vs Site B $300,410, saving $63,590, crossover 17,473 m³ exact / 17,080 m³ rounded (D3); taxi corrected totals 24,900 / 25,780 (D4) |

Board-arithmetic discrepancies D1–D6 are shown with corrected values alongside the board figures, never silently replaced. Engine findings E-01–E-06 are documented in `docs/quality-assurance/engine-findings.md` and surfaced in the UI where they apply (E-01 Crashing, E-02 Nonlinear, E-06 Location, E-05 Crashing notes).

## 6. Verification evidence (run 5 Dec 2026)

```bash
cd ~/workspace/smart-academy-feasibility-platform
npm test                          # 5 files, 129/129 pass
npx tsc --noEmit --incremental false   # clean, exit 0
npx eslint app lib components     # clean, exit 0
npm run build                     # succeeds; 17 routes prerendered
npm start -- --port 3100          # production server; all 14 screens HTTP 200
```

Runtime check (headless Chromium, 1440×900): all 14 screens render with their correct titles and **zero console errors / page errors**. Workbook-parity spot checks on the rendered pages: Base I₀ 825,000; v = 260; contribution 940; break-even 102.13 → 103 (EGP 122,553); monthly profit at 220 = 110,800; Year-1 profit 1,329,600; 3-year profit 7,959,360; payback 7.45 mo; net ROI 864.8% / gross 964.8%; sensitivity price ±307,296; A–K 72 days, critical A–B–D–E–G–I–J–K, slacks C 6 / F 5 / H 9; PERT 73.50 d, σ 2.72, P(≤75d) 70.9%; crashing optimum 62 d (net +11,000), minimum 55 d (net −11,000); L4 17 d / 15 d.

## 7. Defects found in QA and fixed

1. **ESLint React 19 hooks errors (7 errors, 4 warnings)** in the Financial, Scenarios, Technical pages and the store. Fixed by restructuring, not suppressing: draft-reset and role re-derivation now use React's "adjusting state during render" pattern; draft validation/commit moved into field change handlers; `Date.now()` in render scope replaced with a module counter; unused disables removed; `useMemo` dependencies corrected. One documented exception remains: the store's one-time mount load from localStorage (external-system sync, `[]` deps, cannot loop) carries a targeted `eslint-disable` with a justification comment.
2. **Report-page hydration error (React #418).** Caused by `new Date()` timestamps rendered during SSR (snapshot `generatedAt`, baseline `updatedAt`). Fixed by making the baseline `updatedAt` a fixed approved date (5 Dec 2026 — the store stamps the real time on every user edit) and rendering generated timestamps with `suppressHydrationWarning`, React's designed escape hatch for timestamps.
3. **Network diagram clipped on desktop.** The SVG was wider than its card (1,192 px) and the overflow was hidden. Fixed with a `viewBox` + `width: 100%` responsive SVG (min-width 720 px, horizontal scroll below that) and trimmed node labels so ES/EF/slack always fit inside nodes.
4. **Chart lines invisible in screenshots/PDFs.** Recharts entrance animations restart when a full-page screenshot (or print) resizes the viewport, so lines/bars were captured mid-animation (dots visible, lines missing). The path existed in the DOM with a complete `d`. Fixed by disabling animations on all 15 chart elements (`isAnimationActive={false}`) — correct for an analytical tool whose charts must print and screenshot deterministically.

## 8. Screenshots and sample outputs

`reports/samples/screenshots/` — one full-page PNG per screen (1440 px wide):

`overview.png`, `market.png`, `technical.png`, `financial.png`, `scenarios.png`, `location.png`, `nonlinear.png`, `scheduling.png`, `gantt.png`, `network.png`, `pert.png`, `crashing.png`, `risk.png`, `report.png`

`reports/samples/Smart-Academy-Report-sample.pdf` — 19-page A4 PDF printed from the live Final Report page (print stylesheet, backgrounds on), verifying the PDF export path end to end.

## 9. Deviations from the directive

1. **Vitest `@/` alias added** to `vitest.config.ts` (the engines used relative imports; UI code needed the alias the rest of the project uses). Tests still pass.
2. **Lecture 4 minimum duration:** the directive's PM-07 case expects "Min duration 17 days". The engine proves the technical minimum is **15 days** (workbook labels the economic stop as the minimum). Both values are shown, labelled, with the reasoning — the classroom sequence 20→19→18→17 is reproduced exactly.
3. **Nonlinear second derivative:** the workbook's B23 computes C″ = +10 but labels it π″. The platform uses the correct π″(3) = **−10** and notes the mislabelling.
4. **Market-range low end (USD 309m):** flagged during UI work as not visible in the §2.2 forecaster table — resolved by checking the blueprint text: "estimates range from USD 309m (IMARC, 2024) to USD 875m (Ken Research, 2025)". The range is shown as the blueprint states it.
5. **Fixed-cost split and HR role split** are illustrative distributions of the approved totals (Base fixed 96,000; staff 54,000), labelled as such in the UI. The workbook gives totals only.
6. **Chart animations disabled** and **report timestamps** handled as in §7 (items 2 and 4).

## 10. Remaining work

- **GitHub (blocked on the owner):** no remote exists and nothing is pushed. After the owner authorises via the GitHub connect page: verify the account, create the private `smart-academy-feasibility-platform` repo, set origin, push `main`, create the 9 milestones and seed issues, fix the placeholder commit identity (`Muse <muse@local>`) and CODEOWNERS, then tag v0.1.0 (foundation + engines) and v0.2.0 (full UI) once the owner accepts the build.
- **Owner decisions:** OD-09 (benefit per day saved — currently an editable illustrative input defaulting to EGP 10,000/day) and OD-10 (custom LMS if the hosted LMS proves unsuitable).
- **Validation gates G-1–G-5** are the owner's business actions (instructor quotations, payment-fee confirmation, priced content plan, demand experiment, legal/tax review). The platform tracks them; it cannot complete them.
- **Mobile spot-check not done:** the layout is responsive (stacking grids, horizontally scrolling tables/diagrams) but screenshots were verified at desktop width only.
- **The 220 enrolments/month Year-1 figure remains an assumption** until gate G-4 validates it; the recommendation stays conditional.

## 11. Security and quality limitations

- No authentication, no backend, no database: the study lives in the browser's localStorage plus JSON export. Anyone with the machine can read or change the study file — appropriate for a single-user analytical tool, not for multi-user or sensitive data.
- No secrets, credentials, student data or payment data are stored or transmitted. No external requests are made at runtime.
- All market figures are sourced (S1–S8) or labelled assumptions; no figures were invented. Competitor financials are shown as "Not verified" where the blueprint has none.
- Operating profit is pre-tax, pre-depreciation throughout and is never labelled "net profit". ROI is simple net ROI over the stated horizon with the gross ratio shown separately.

## 12. How to run it

```bash
cd ~/workspace/smart-academy-feasibility-platform
npm install        # dependencies are already installed; run again after a fresh checkout
npm run dev        # http://localhost:3000  (redirects to /overview)
npm test           # 129 Vitest assertions
npm run build      # production build
npm start          # serves the production build (default port 3000)
```

Git history on `main`: `6c8682a` foundation → `a97d377` governance → `eac6e44` engines → `8583c19` status → feature branches for business modules, academic modules, risk/reporting (merged with `--no-ff`) → QA fixes (lint, hydration, network layout, chart animations) → this report. No remote is configured; nothing has been pushed.
