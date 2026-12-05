# ADR-0001 — Frontend-first MVP, no backend

- **Date:** 5 Dec 2026
- **Status:** Accepted (Blueprint v1.1 §9.1–9.2)

## Context

The platform is a single-user analytical tool: its value is computation and
presentation, not multi-user collaboration. The approved architecture is
frontend-first.

## Decision

Build the MVP as a frontend-only Next.js (App Router) + TypeScript +
Tailwind application. State lives in a typed store persisted to
localStorage (versioned schema) with JSON export/import. No NestJS, no
PostgreSQL, no authentication, no accounts in MVP.

## Alternatives considered

- NestJS + PostgreSQL backend from day one — rejected: the most expensive
  way to store a JSON file; no MVP requirement needs it.
- Backend later, engines shared as a TypeScript package — accepted as the
  migration path (engines are pure modules with no React dependency, so
  they can move unchanged).

## Consequences

- Triggers to add a backend (any one): saved studies across devices;
  history must survive browser clear/device loss; two or more named
  collaborators; user accounts. Until a trigger is met, the API layer is a
  module boundary inside the frontend (engine function signatures).
- Deployment is static hosting from the Next.js build; no secrets, no
  database to back up.
