# Changelog

All notable changes to the Smart Academy Feasibility Study Platform are
documented here. Versioning follows Semantic Versioning; the version
milestones are defined in `docs/PROJECT-STATUS.md`.

## [Unreleased]

### Added
- Project foundation: Next.js 16 + React + strict TypeScript + Tailwind v4
  scaffold, App Router layout, sidebar navigation for all 14 screens.
- Design system (`components/ui.tsx`) from Blueprint v1.1 tokens
  (navy #0F2A44, teal #0E7C7B, accent #B3402E, gold #C9A227, Inter).
- Study store (`lib/store.tsx`): single typed state, versioned localStorage
  persistence, JSON export/import, reset to approved baseline.
- Approved v1.1 baseline data (`lib/data/baseline.ts`): three scenarios,
  A–K activities with crash data, investment breakdown, risk register
  R-01–R-08, validation gates G-1–G-5, market sources S1–S8.
- Calculation engines (`lib/engines/`): finance, scheduling
  (CPM/PERT/crashing), location, nonlinear, risk — pure TypeScript,
  129 Vitest assertions covering FIN-01–14, PM-01–08, LOC-01–06,
  NL-01–03, all passing.
- Classroom datasets L1–L4 (`lib/data/classroom.ts`) transcribed from the
  workbook; findings E-01–E-06 recorded
  (`docs/quality-assurance/engine-findings.md`).
- All 14 UI modules: Overview, Market, Technical & Ops, Financial
  Simulator, Scenario Comparison, Location, Nonlinear Cost, Scheduling
  Studio, Gantt, Network Diagram, PERT, Time Crashing, Risk Analysis,
  Final Report, plus study export/import/reset in the sidebar.
- Report snapshot builder (`lib/report.ts`) with gate-controlled DRAFT
  watermark and print-to-PDF export (19-page A4 sample verified).
- QA fixes: React 19 hooks restructure, report hydration error, responsive
  network diagram, deterministic (animation-free) charts.
- Implementation report and per-screen screenshots
  (`reports/IMPLEMENTATION-REPORT.md`, `reports/samples/screenshots/`).
- GitHub governance: CI workflow (typecheck, lint, tests, build), release
  workflow (tag-gated), PR/issue templates, CODEOWNERS placeholder,
  `docs/PROJECT-STATUS.md`, ADRs.

### Notes
- No stable version released yet. GitHub remote pending owner authorization.
- Commit identity is a local placeholder (`Muse <muse@local>`) until the
  owner's GitHub identity is established — see `docs/PROJECT-STATUS.md`.
