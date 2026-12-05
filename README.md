# Smart Academy — Interactive Feasibility Study Platform

An independent web application that evaluates whether launching and operating
the proposed **Smart Academy** educational business (Egypt, EGP) is
commercially, financially, technically and operationally viable.

This is **not** the educational LMS. It does not enrol students, play course
video, or process educational payments. It is the analytical tool that
studies the business: a user inspects the study, edits assumptions, runs the
mathematics, compares scenarios, analyses the implementation schedule,
evaluates risks, and exports a complete, traceable feasibility report.

**Source of truth:** Smart Academy Blueprint v1.1 (5 Dec 2026) and the
corrected Financial Model v1.1 workbook. Every important output is traceable
to its inputs and formula. Market facts are sourced (S1–S8); everything else
is an explicit, editable, labelled assumption.

## Status

| Item | State |
| --- | --- |
| Current phase | Stage 2 — Mathematical engines (in progress) |
| Stable version | None yet — pre-release, `main` is the integration branch |
| Recommendation | **Conditionally feasible** (Blueprint v1.1) — five validation gates G-1–G-5 must pass before any investment decision |
| GitHub remote | Not yet configured — awaiting owner GitHub authorization (see `docs/PROJECT-STATUS.md`) |

## What it does

- **Executive Overview** — live KPIs for the active scenario (investment, revenue, costs, profit, break-even, ROI, payback, schedule, risks, feasibility status).
- **Market Feasibility** — sourced market size range, segments, competitors, SWOT, and a bottom-up demand model (population → reach → conversion → paid enrolments).
- **Technical & Operational** — infrastructure checklist, personnel costs linked to the financial model, and five workflows with owners and failure points.
- **Financial Feasibility & Simulator** — editable inputs; variable cost is a live formula `v = 180 + 44 + 3% × price`; contribution, break-even (continuous and whole-enrolment threshold), profit, ROI, payback from the monthly cash-flow sequence, sensitivity analysis.
- **Scenario Comparison** — Conservative / Base / Optimistic as independent assumption sets.
- **Location & Transport** — optional physical-centre comparison (EGP) plus the Lecture 6 classroom site-selection and taxi examples (original USD/LE units, discrepancies shown, not hidden).
- **Scheduling Studio** — general CPM engine (forward/backward pass, multiple critical paths), Gantt and network diagrams generated from the same model, PERT with completion probability, and economic time crashing with an explicit stop decision.
- **Nonlinear Cost Analysis** — Lecture 5 polynomial cost function: optimum, maximum profit, minimum AVC, loss analysis, with derivations shown.
- **Risk Analysis** — register with P×I scoring, 5×5 matrix, and a readiness gate (High risks need an owner and mitigation).
- **Final Report** — PDF export (print-to-PDF) from live study state, carrying a `DRAFT — ASSUMPTIONS UNVALIDATED` watermark until gates G-1–G-5 pass or are accepted.

## Technology

Next.js 16 (App Router) · React · TypeScript (strict) · Tailwind CSS v4 ·
Recharts · Vitest · localStorage persistence (versioned schema) · no backend
in MVP (see `docs/decisions/ADR-0001`).

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Vitest — engine + mathematical validation suite
npx tsc --noEmit   # strict typecheck
npm run build      # production build
npm start          # serve the production build
```

Requires Node.js 24 (see `.nvmrc` if present; CI uses Node 24).

## Repository structure

```text
app/                  Next.js App Router — one route per screen (14 screens)
components/           Design-system primitives (ui.tsx) and app shell (sidebar/nav)
lib/
  types.ts            Domain types — single source of truth for the study shape
  store.tsx           Study store: typed state, validation, localStorage persistence
  data/baseline.ts    Approved v1.1 baseline assumptions (labelled evidence vs assumption)
  data/classroom.ts   Lecture 1–6 classroom datasets, transcribed from the lecture PDFs
  engines/            Pure TypeScript calculation engines (no React):
    finance.ts        C(x), contribution, break-even, cash flow, payback, ROI, sensitivity
    scheduling.ts     CPM, PERT, crashing (general DAG engine)
    location.ts       Business + classroom site comparison, taxi analysis
    nonlinear.ts      Polynomial cost-function analysis (Lecture 5)
    risk.ts           Risk scoring, bands, matrix
docs/
  PROJECT-STATUS.md   Continuity document — read this first when resuming work
  architecture/       Architecture notes
  academic/           Lecture PDFs (originals, unchanged)
  financial-model/    Financial Model v1.1 workbook (authoritative numbers)
  implementation/     Blueprint v1.1 PDF + change log + validation report + mapping
  decisions/          Architecture Decision Records (ADRs)
  quality-assurance/  Test matrices and QA evidence
reports/samples/      Sample generated reports (not authoritative specs)
```

## Key figures (Base scenario, Blueprint v1.1 — illustrative assumptions)

| Figure | Value |
| --- | --- |
| Business investment I₀ | EGP 825,000 (contingency a true 10% of EGP 750,000) |
| Feasibility-platform build budget | EGP 420,000 — **separate**, never inside I₀ |
| Variable cost / enrolment at EGP 1,200 | EGP 260 = 180 + 44 + 3% × 1,200 |
| Break-even | 102.13 → **103 paid enrolments / month**; EGP 122,553 revenue |
| Year-1 operating profit (Base) | EGP 1,329,600 |
| Payback (Base) | ≈ 7.4 months (formula-driven, all 3 years) |
| Net ROI, 3-year (Base) | 864.8% simple (gross ratio 964.8% — shown separately, never interchanged) |
| Build duration (A–K) | 72 working days; critical path A–B–D–E–G–I–J–K |

Operating profit is **pre-tax, pre-depreciation** and is always labelled as such;
it is never called "net profit". The 220 paid enrolments/month Year-1 figure
is an **assumption** until validation gate G-4 (demand experiment) passes.

## Contributing

See `CONTRIBUTING.md` (branches, Conventional Commits, PR gates). Every
change must pass `npx tsc --noEmit`, `npx eslint app lib components`,
`npm test` and `npm run build` before merging.

## Licence

Private project — all rights reserved by the owner.
