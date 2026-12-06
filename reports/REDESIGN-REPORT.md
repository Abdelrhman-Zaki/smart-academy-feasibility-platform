# SMART ACADEMY — COMPLETE UI/UX REDESIGN · DELIVERY REPORT

**Project:** Smart Academy Feasibility Study Platform
**Branch:** `feature/complete-ui-redesign-bilingual`
**Base:** `main` @ `eb4dc13`
**Date:** 2026-12-06
**Status:** Implemented, verified, pushed, PR opened.

## 1. Publication

- **Remote branch:** `feature/complete-ui-redesign-bilingual`
- **Snapshot push #1:** `fe0d5e1e6900a34f7a52ce26df49317813a85ab0` (72 text files; verified by reading back `lib/i18n/index.tsx`)
- **Pull request:** [#5](https://github.com/Abdelrhman-Zaki/smart-academy-feasibility-platform/pull/5) — "feat: complete UI/UX redesign + Arabic/English bilingual (Quiet Precision)", targeting `main`
- **Local branch:** 15 commits (see §10); HEAD includes this report. This report was committed after snapshot #1 and published to the same remote branch in a follow-up snapshot push (verified by reading it back from the branch).
- **Push method:** Muse GitHub connector `push-files` (text-only snapshot, single commit). Excluded from the remote snapshot, as with the earlier `main` snapshot: `.github/workflows/*` (the GitHub App has no Workflows permission) and all binary files — screenshots (PNG), PDF samples, the workbook XLSX, lecture PDFs, blueprint PDF. Those files exist in the local branch and must be added via the website if the remote branch needs them. Local branch history (all 15 commits) is intact in the local repo.

## 2. Summary

The current visual design was rejected as AI-generated and generic. This redesign rethinks the visual system, layout composition, typography and component hierarchy from the ground up across all 14 screens, and implements full Arabic/English bilingual support with real RTL/LTR behaviour — while preserving every calculation, engine, and all functionality. Arabic is the default language.

**What changed:** design tokens, fonts, shell/navigation, all shared primitives, all 14 screens, a new i18n architecture, and the report/PDF pipeline.
**What did not change:** `lib/engines/*` and their tests (untouched), all financial/mathematical logic, the store schema and persistence key (`sa-feasibility-study-v1`), scenario switching, JSON import/export, validation gates, the report snapshot builder's outputs.

## 3. Audit findings (full audit: `reports/REDESIGN-AUDIT.md`, 819 lines)

Top findings from the audit of the rejected design (evidence: 24 screenshots at 1440px + 3 mobile, from a pristine `eb4dc13` build, zero console errors):

1. **The KPI wall was the visual system** — 73 identical `<Kpi>` boxes (Overview 12, Financial 12, PERT 12); the verdict ("Conditionally feasible") was visually quieter than "Monthly fixed cost".
2. **One card, 54 times** — every section the same white `rounded-lg border` card with a 15px title; nothing specific to Smart Academy, Egypt, or a feasibility study.
3. **DRAFT shouted 5× on one screen** (Overview: header pill, PageHeader badge, callout, sidebar pill, footer); the Report watermark rendered as a clipped diagonal artefact overlapping the KPI row.
4. **Risk overflowed at desktop width** — only page with horizontal overflow at 1440px; 1,043px wide at 390px; P/I/category selects rendered as blank chevron boxes; register text truncated.
5. **Overview cash-flow chart was empty** — monthly-profit bars (~EGP 110k) plotted on the cumulative axis (to EGP 7.5m) were ~1.5% of chart height and invisible; payback point unmarked.
6. **Charts had no identity** — all six Recharts charts shared dashed grids, 12px grey ticks and navy/teal; Location's crossover chart marked nothing at the 101.19 trips/month crossover it exists to show, and its Y axis had no unit.
7. **Gantt/Network were postage stamps** — both pages exactly one viewport tall with ~300px dead space below; Network nodes 148×58px with 10–13px text; non-critical Gantt bars read as empty outlines.
8. **Tables right-aligned prose** — `DataTable` right-aligned every non-first column, so descriptive text was ragged and EGP values wrapped mid-number.
9. **Bilingual was a full rebuild** — ~1,270 user-visible strings (~640 in app/components, ~630 in lib/, including full English paragraphs generated inside the read-only engines); `lang="en" dir="ltr"` hardcoded; Inter latin-only; sidebar `fixed left-0` + `lg:pl-64`; KPI `border-l-4`; Gantt/Network SVGs and all Recharts axes hardcoded LTR; 97 `→` arrows to flip.
10. **Styling couldn't fix the UX defects** — no way to delete a duplicated scenario (copies accumulate unboundedly); "Admin + other / mo" was a lossy field silently keeping `otherFixed`; destructive actions used unlocalisable native `window.confirm`; Technical wrote to the shared store on every keystroke; no undo anywhere.

The audit also contains per-screen findings for all 14 screens, a per-file hardcoded-string inventory, a 20-item RTL defect list (R1–R20), explicit remove/redesign/keep lists, and a P0–P3 priority ranking.

## 4. New visual direction — "Quiet Precision"

A premium analytical workbench (Apple-level simplicity + professional financial software + engineering precision). Minimal without feeling empty, sophisticated without being decorative, information-rich without being crowded.

**Avoided throughout:** excessive gradients (especially purple-to-blue), glassmorphism, neon/glowing backgrounds, decorative orbs and abstract shapes, emoji icons, grids of identical cards, excessive rounding/shadows/pills, icon containers with coloured backgrounds, random icons beside headings, giant numbers without units or context, decorative charts, excessive animation.

**Layout language:** open layouts for important summaries; structured sections with subtle horizontal separators; tables for comparable numerical information; inline labels for metadata; well-designed forms for assumptions; charts only when they reveal relationships; expandable details for secondary explanations. Cards are used only when they meaningfully group content.

## 5. Design tokens (`app/globals.css`, Tailwind v4 `@theme`)

| Token | Value | Role |
|---|---|---|
| Primary blue | `#2855A6` | Primary interaction + important information only |
| Dark text | `#172033` | Primary text |
| Secondary text | `#667085` | Supporting text |
| Background | `#F7F8FA` | Main background |
| Surface | `#FFFFFF` | Surfaces |
| Border | `#E5E7EB` | Subtle borders |
| Success / Warning / Danger | restrained green / amber / red | Positive-or-verified / unvalidated-assumption / negative-or-error states only |

Legacy navy/teal/accent/gold tokens were kept during the transition so not-yet-redesigned screens kept rendering; the redesigned screens use only the new tokens. Spacing scale, small consistent radii, and restrained shadows are centralized in the theme. All new CSS uses **logical properties** (`margin-inline-start/end`, `padding-inline`, `inset-inline`, `text-align: start/end`); no physical `left`/`right` in new styles. Typography hierarchy tokens cover display, page title, section, subsection, body, supporting, table, caption, label, and input text. Financial values use `font-variant-numeric: tabular-nums`. The print stylesheet (report prints via `window.print()`) was preserved.

## 6. Fonts + loading strategy

- **Arabic:** IBM Plex Sans Arabic. **Latin:** Inter. Stack: `'IBM Plex Sans Arabic'`, `'Inter'`, system fallbacks. Never any negative letter-spacing on Arabic.
- **Loading decision (documented in `app/layout.tsx`): Google Fonts CDN `<link>` (with preconnect), NOT `next/font/google` self-hosting.** Self-hosted fonts are woff2 binaries; the GitHub connector's text-only push cannot publish them to GitHub Pages, so the live site would silently fall back to system fonts. The CDN link guarantees the live site actually gets the fonts.
- **Caveat:** the VM's egress proxy blocks Google Fonts, so headless screenshots taken in this environment render with fallback fonts (and log `ERR_TUNNEL_CONNECTION_FAILED` for the font requests). This is an environment limitation, not an app defect; the link is present in the served HTML and was verified there.

## 7. i18n / RTL architecture

**Custom React-context i18n — deliberately NOT next-intl.** The app is a static export for GitHub Pages (no server components, no locale routing, no middleware), so locale is a field on the study state, not a URL segment.

- **Files:** `lib/i18n/types.ts` (`Locale = 'ar' | 'en'`, `DEFAULT_LOCALE = 'ar'`, `directionOf`, `isLocale`); `lib/i18n/dict/*.ts` — one namespace module per area, each exporting `<name>En` (canonical shape, no `as const`) and `<name>Ar: typeof <name>En` (`common`, `nav`, `business`, `academic`, `riskReport`); `lib/i18n/index.tsx` — merged `dictionaries`, `Dict` type (derived from the English dictionary, so a missing Arabic key is a compile error), `LocaleProvider`, `useLocale()` exposing `{ locale, setLocale, t, dir, formatNumber, formatCurrencyEGP, formatPercent, formatDate }`.
- **Persistence:** locale lives on the study state (`lib/types.ts`, `lib/data/baseline.ts` defaults `locale: "ar"`) and persists in the existing localStorage key `sa-feasibility-study-v1` with everything else. `migrateStudy()` defaults a missing/corrupt locale to `'ar'` on load and on import; `resetToBaseline` preserves the locale (a display preference, not study data). Switching locale touches no scenario, input, or gate.
- **Document direction:** `app/layout.tsx` ships `lang="ar" dir="rtl"` so first paint is already correct; `LocaleProvider` updates `document.documentElement.lang/dir` on every locale change.
- **Formatting:** `Intl` with `ar-EG` / `en-US` — numbers, EGP currency (EGP / جنيه مصري clearly identified), percentages, dates. Values are mathematically identical across locales; switching language never modifies stored numeric values. Arabic medium dates render numerically (`٦/١٢/٢٠٢٦`) — that is this ICU's `ar-EG` `dateStyle: "medium"` output, verified in Node, not a defect.
- **Mixed-direction content:** `<Ltr>` (`dir="ltr"` + `unicode-bidi: isolate`) and `<Formula>` (components/ui.tsx) wrap every formula, identifier, URL, and math expression inside RTL text. Formulas are never reversed: e.g. `Z = (Target − Expected Duration) / Standard Deviation`, `C(x) = F + v·x`, `π″(3) = −10`.
- **Sidebar/navigation:** sidebar sits on the inline-start side via `start-0` / `ps-64` (right in RTL, left in LTR), active indicator on `border-inline-start`, grouped modules, plain lucide icons with no coloured icon containers. Language switcher (`العربية | English`) is prominent in the header in both modes and on mobile.
- **Charts:** titles, axes, legends and tooltips localized via the dictionaries; numerical axes are never mirrored and data order never changes; Gantt/Network SVG coordinate systems stay LTR-logical in both locales (dependency direction never mirrored — only chrome/labels translate); the 97 `→` arrows are handled directionally.
- **Terminology:** centralized glossary in the dictionaries (e.g. Overview = نظرة عامة, Break-even Point = نقطة التعادل, Critical Path = المسار الحرج, Time Crashing = تقليل مدة المشروع, Payback Period = فترة استرداد رأس المال). Technical abbreviations CPM, PERT, ES, EF, LS, LF are kept with Arabic explanations.

## 8. Screens redesigned (all 14)

| Screen | Redesign |
|---|---|
| Executive Overview | Verdict + gates first; financial summary as one structured table (label start / value end, tabular, no-wrap) instead of the 12-KPI wall; DRAFT only via the shell; cash-flow chart fixed with dual axes (profit right, cumulative cash left) + red dashed payback line at month 8 with label; schedule, top risks, 3-year table, evidence register kept, all engine-derived. |
| Market Feasibility | Research workspace: sourced stats as a structured list; market size as the range badge USD 309m–1,182m with the 4-forecaster table; bottom-up demand model 220,000 × 10% × 1% = 220/mo with every step shown and assumptions labelled; competitor table with per-row sourced notes + one "not verified" caption; SWOT as prose sections; pricing break-even table; source register with translated confidence levels. |
| Technical & Operational | Draft-then-commit personnel editing (local draft, Apply/Discard commit to the store — no more per-keystroke writes to the shared model); role total still equals the active scenario's `fixedStaff`; draft holds numbers only so locale switches never leave stale-language role names. |
| Financial Feasibility | Results as a structured two-column table with named quantities + units (no 12-KPI wall, no bare giant numbers); assumption groups; 9 worked `FormulaTrace`s with localized labels and pure LTR formulas; monthly model; investment separation A/B with translated item labels; sensitivity table + localized chart; payback carries its unit. |
| Scenario Comparison | Admin and Other are now separate fields (lossy merged field removed); **delete with localized inline confirmation** (`deleteScenario` in the store — refuses the active scenario and the last scenario); active scenario distinguished by label + highlighted comparison column, not colour alone; Year-1 vs 3-year profit as two separate charts with separate axes; scenario names localized (متحفظ/أساسي/متفائل; copies keep base name + "(نسخة)"). |
| Location Comparison | Comparison tables, cost breakdowns, transport costs, decision summary, assumptions visible. Crossover chart marks the ≈101.19 trips/month transport-volume crossover (E-06) with dashed ReferenceLine + dot + label; all Y-axes carry units. |
| Project Scheduling Studio | Coherent workspace: activity management, dependency editing, timeline, Gantt, critical path, schedule details. Editor-card dead space fixed (`items-start` grid). RTL does not change dependencies or chronological meaning. |
| Gantt Chart | Full-width, details card below (1,249px vs 900 before); non-critical bars are solid + diagonal hatch, never empty outlines; critical distinguished by shape + label, not colour alone. |
| Network Diagram & CPM | Natural-size 208×104px nodes (12–14px text, ES/EF/LS/LF/slack + explicit critical tag), CPM table below (1,550px vs 900); precise connectors; multiple critical paths; graph structure and all predecessor/successor relationships identical in both directions. (Deliberate tradeoff: the diagram scrolls horizontally inside its card at 1440px for the A–K build, for legible full-size nodes.) |
| PERT Analysis | Structured analytical layout; inputs clear, calculated values distinguishable, probability results interpretable, assumptions visible. Z formulas in `<Formula>`/`<Ltr>`. |
| Time Crashing | Engineering decision workspace: normal vs crashed duration, cost per day saved, incremental/accumulated cost, benefit, net benefit, current critical paths, economic-optimum marker. Shows BOTH the 17-day economic stop and the 15-day technical minimum as first-class figures (E-01), plus the slopes-only flag (E-05). |
| Nonlinear Cost Analysis | Cost function, derivative, AVC, marginal cost, profit function, stationary points, feasible range, max profit, minimum acceptable price, loss; real mathematical visualization with readable axes/labels and optimum + min-AVC markers. π″(3) = −10 (E-02, not +10). |
| Risk Analysis | Register sorted by score, inline editing (auto-growing textareas), add with auto id R-09…, 5×5 matrix click-to-filter, readiness gate — all kept. Overflow fixed (no horizontal overflow at 1440px or 390px in either locale); blank P/I/category chevron selects fixed; register truncation fixed; matrix is functional, not a decorative heatmap; delete uses inline two-step localized confirmation (no `window.confirm`). |
| Final Report | Consultancy-document layout: editorial hierarchy, proper tables, mathematical clarity, section spacing, figure captions, references. Snapshot sections + gate controls writing `study.gates`; DRAFT as a clean banner (diagonal watermark removed). Report renders in the selected language; language choice for the export is provided on the page; prints correctly in both languages (see §9). |

## 9. Report / PDF

- Export is `window.print()` through the existing print stylesheet (preserved from `globals.css`); the screen `PageHeader` is hidden in print (`no-print`) so the printed PDF starts with the print-only running header and cover band.
- `lib/report.ts`: `buildReportSnapshot(study, opts)` with locale options; labels localized via the `riskReport` namespace; Year 2/3 revenue added so the yearly table is complete.
- **Verified with real printed PDFs in both languages** (Chromium `printToPDF`, A4, 19 pages each, rendered to images and visually inspected): Arabic cover has connected letters, correct RTL order, clean DRAFT banner, §5 formulas in correct LTR order (`EGP 180 + EGP 44 + 3.0% × EGP 1,200`, `EGP 96,000 / (EGP 1,200 − EGP 260.00) = 102.13`, ROI `(EGP 7,959,360 − EGP 825,000) / EGP 825,000 = 864.8%`), §10 table aligned, appendices clean. English PDF likewise verified. Fixes made during verification: identifier wrapping (`R-01` breaking as `R- / 01`, fixed with `whitespace-nowrap`), Appendix B dates reordering in RTL (`13 Sep 2026` → wrapped in `<Ltr>`), print leak of the screen header.
- Samples: `reports/samples/redesign/pdf/report-ar.pdf`, `reports/samples/redesign/pdf/report-en.pdf`.

## 10. Files changed & commits

**94 files, +8,135 / −2,457** vs `main` @ `eb4dc13` (includes 51 committed binary evidence files). Text changes: new i18n system (5 namespace dicts + provider), rewritten `globals.css`, `layout.tsx`, `shell.tsx`, `ui.tsx`, all 14 screen pages, `charts.tsx`, `scheduling-charts.tsx`, `report.ts`, `store.tsx` (locale + `deleteScenario` + import-error codes), `types.ts`, `baseline.ts`, `.gitignore` (Next.js auto-generated `AGENTS.md`).

Commits on `feature/complete-ui-redesign-bilingual` (base `eb4dc13`):

| Commit | Subject |
|---|---|
| `4362dff` | feat(i18n): Arabic-first custom i18n infrastructure |
| `dd75da0` | feat(design-system): Quiet Precision tokens + Google Fonts CDN |
| `d394607` | refactor(shell): Quiet Precision shell + restyled primitives |
| `9c96ffc` | chore(gitignore): ignore Next.js auto-generated AGENTS.md |
| `60b8ca6` | docs(audit): visual and technical audit for UI redesign |
| `c113b11` | feat(i18n): add academic dictionary namespace (en + ar) |
| `570f7e4` | feat(i18n): riskReport namespace (Risk + Final Report, en + ar) |
| `970c989` | feat(risk,report): bilingual redesign of Risk Analysis + Final Report |
| `72c77dd` | feat(business): bilingual redesign of Overview, Market, Technical, Financial, Scenarios |
| `cfedd28` | fix(risk,report): auto-growing register textareas; Latin currency in formulas |
| `0a46fc0` | fix(report): no-wrap identifiers/dates in tables; hide screen header in print |
| `adbf96d` | feat(academic): bilingual redesign of the seven academic screens |
| `5d51592` | fix(i18n): localize Financial worked-calculation traces |
| `b0360c1` | docs(screenshots): integrated ar-RTL + en-LTR captures of all 14 screens |
| — | docs(redesign): delivery report for complete UI/UX redesign + bilingual (this file; HEAD of the branch) |

**UX improvements beyond styling:** scenario delete; Admin/Other split; draft-then-commit technical editing; inline localized confirmations replacing `window.confirm`; localized import-error codes (store returns codes, shell translates); DRAFT deduplicated to the shell; cash-flow chart dual-axis + payback marker; crossover chart marker + axis units; full-width Gantt/Network; risk register overflow/select/truncation fixes; report print fixes.

## 11. Verification results

| Check | Result |
|---|---|
| `npm test` | **129/129 pass** (5 files) — engines untouched, no regressions |
| `npx tsc --noEmit` | clean |
| `npx eslint app lib components` | clean |
| `npm run build` | green, 17/17 static routes |
| Integrated screenshots (coordinator pass) | all 14 screens × ar-RTL + en-LTR at 1440px + 390px mobile for Overview/Financial/Risk; `dir`/`lang` correct on every page; **zero horizontal overflow** at both widths; **zero console errors** except the VM-blocked Google Fonts CDN requests |
| Chart rendering | Recharts charts render correctly in live viewports (measured SVG sizes + viewport screenshots); blank charts in stitched fullPage captures are a known Recharts/ResponsiveContainer capture artefact, verified not real in three independent viewport probes (overview cash-flow, nonlinear, crashing) |
| Locale switching | verified via localStorage seeding + UI switcher in QA passes; study state, scenario and inputs preserved across switches (locale is a display field on the study state) |
| Static export | verified in a throwaway copy (`output: 'export'` + basePath): build exit 0, `out/overview.html` + `out/index.html` produced with `lang="ar" dir="rtl"` |

**Screenshots inventory** — `reports/samples/redesign/{ar,en}/`: `{overview,market,technical,financial,scenarios,location,nonlinear,scheduling,gantt,network,pert,crashing,risk,report}.png` per locale, plus `{overview,financial,risk}-390.png` per locale and `{financial-traces}.png` per locale (evidence for the trace-localization fix). Workstream evidence also committed: `reports/samples/redesign/{risk,report}-{ar,en}-{1440,390}.png`, `reports/samples/redesign/pdf/report-{ar,en}.pdf`, `reports/samples/screenshots/redesign-business/` (15 PNGs).

## 12. Remaining limitations (stated plainly)

1. **Engine-generated and stored-data strings stay English by design.** Engine validation messages (crashing stop recommendation, PERT notes, nonlinear notes) come from the read-only engines, and stored/sourced data (risk titles/owners/mitigations, market-source titles/facts, gate names, investment/platform-budget labels, activity/site/lecture names) lives in `lib/data/baseline.ts` as study data. The UI translates around them at the boundary (scenario names, source-confidence values), but a risk title such as "Enrolment below 150/mo in Year 1" still reads in English on the Arabic risk page. Translating stored data would require a data-model change (a per-locale label map for baseline records), which is a follow-up, not a styling fix.
2. **Fonts fall back in this VM** (see §6): Google Fonts is blocked by the VM egress proxy, so local/headless captures show system fonts. The live Pages site will load IBM Plex Sans Arabic + Inter from the CDN; that could not be verified from the VM.
3. **Network diagram scrolls horizontally inside its card at 1440px** for the A–K build (deliberate tradeoff for legible full-size nodes).
4. **Cosmetic:** the min-AVC marker label on the nonlinear MC/AVC/ATC chart sits close to the Y-axis title at the top-left; both remain legible.
5. **FullPage screenshot artefact:** Recharts charts appear blank in stitched fullPage captures; they render correctly in live viewports (verified by measurement + viewport screenshots). Anyone re-capturing should use viewport shots for chart sections.
6. **Snapshot push, not history:** the remote branch holds one snapshot commit, not the 14-commit local history (connector limitation, same as the earlier `main` snapshot). The local branch retains full history.
7. **§9 classroom paragraph** in the report repeats the crossover values (17,473 / 17,080 m³) — pre-existing v1.1 wording, not introduced by the redesign.
