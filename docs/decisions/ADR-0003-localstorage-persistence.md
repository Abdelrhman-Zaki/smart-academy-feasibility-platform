# ADR-0003 — Client-side persistence with a versioned schema

- **Date:** 5 Dec 2026
- **Status:** Accepted (Blueprint v1.1 §9.4–9.5)

## Context

The MVP must save/load studies, keep scenarios separate, reset to the
approved baseline, and export/import JSON — with no backend.

## Decision

Persist the whole study state to localStorage under key
`sa-feasibility-study-v1` with a `version` field. On load, validate shape
and version; on mismatch, keep the approved baseline and never crash.
JSON export/import uses the same shape; import validates before replacing
state.

## Alternatives considered

- IndexedDB — deferred: localStorage is sufficient for a single study
  document of this size; IndexedDB adds complexity with no MVP benefit.
- No persistence (in-memory only) — rejected: the directive requires
  save/load.

## Consequences

- Schema changes require a version bump and a migration path (or a
  documented baseline reset).
- localStorage is per-browser: cross-device studies are a backend trigger
  (ADR-0001), not a silent expectation.
