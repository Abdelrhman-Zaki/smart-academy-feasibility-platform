# ADR-0002 — Report PDF export via print stylesheet

- **Date:** 5 Dec 2026
- **Status:** Accepted (Blueprint v1.1 §9.5)

## Context

The final report must export to PDF with professional layout, page
numbering, tables and charts, from live study state.

## Decision

MVP export is a client-side printable React view + print stylesheet +
browser print-to-PDF (`window.print()`). The report is frozen at export
time (snapshot stamp: scenario, assumption set, timestamp).

## Alternatives considered

- Server-side PDF rendering (jsPDF / Puppeteer) — deferred: needs a
  backend trigger (ADR-0001); print-to-PDF produces a real PDF with no
  extra dependency and no layout duplication.
- A separate static PDF template — rejected: figures would drift from the
  live study state.

## Consequences

- The report page must be verified in print preview on every release
  (checklist in QA stage).
- The `DRAFT — ASSUMPTIONS UNVALIDATED` watermark is part of the print
  stylesheet and clears only when gates G-1–G-5 pass or are accepted.
