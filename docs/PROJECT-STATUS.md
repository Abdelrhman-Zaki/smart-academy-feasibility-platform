# Project Status — Smart Academy Feasibility Study Platform

> **Read this first when resuming work.** It is the continuity document.
> Verify every claim here against Git and test evidence before acting on it.

## Current state (updated 6 Dec 2026, 03:15 EET)

| Item | Value |
| --- | --- |
| Current phase | **Complete — all stages built and QA-verified; code + static site on GitHub; Pages enable is a 1-minute owner step** |
| Stable version | None yet (pre-release) |
| Current branch | `main` |
| GitHub remote | **Snapshot via connector** — no git remote configured (`git push` has no auth here); pushes go through the connector's `push_files`. Sync record: `~/workspace/smart-academy-feasibility-platform.muse-github-snapshot-sync.json` |
| Repository URL | https://github.com/Abdelrhman-Zaki/smart-academy-feasibility-platform (private) |
| Latest local commit | `86c6f47` docs(status): snapshot pushed to GitHub (e12316b); workflows 403 cause found |
| Latest pushed commit | `e12316b` Initial snapshot on `main` (63 text files, verified) · `135d5a9` static export on `gh-pages` (96 files, verified by reading back `overview.html`) |
| Unpushed commits | All local commits (no remote yet) |
| Active workstreams | None — all workstreams complete; GitHub work blocked on owner authorization |

## GitHub authorization (in progress — one owner step remains)

OAuth **connected 2026-12-05 ~20:00 EET** as **@Abdelrhman-Zaki**
(id 139129156, https://github.com/Abdelrhman-Zaki; connector `get_me`
verified). The owner installed the Muse GitHub App and chose repository
access. `gh` CLI in this environment is still **not** logged in
(`gh auth status` → "You are not logged into any GitHub hosts") — the
connector is the only GitHub access here.

**Repo creation via the API FAILED (2026-12-05 ~21:25 EET):**
connector `create_repository` → `403 Resource not accessible by
integration`. A GitHub App token cannot create a user-owned repository
through the API. The owner must create it manually (30 seconds, no
secrets involved):

1. Open https://github.com/new, name it
   `smart-academy-feasibility-platform`, choose **Private**, and create
   it **without** a README (leave it empty).
2. Come back to this chat and say the repo is created.

**Repo created by the owner 2026-12-05 ~21:31 EET** (private,
`main`, one commit `6ce1e09` "Initial commit" — an **empty README.md**;
the owner created it with the README option ticked). The browser task
that was to create it was closed (goal replaced by the owner's own
action). Read access verified (search finds it; `list_commits` shows
the one commit; remote README confirmed empty).

**Push SUCCEEDED 2026-12-05 ~21:52 EET** — remote `main` HEAD is now
`e12316b` (verified by reading back `list_commits` and `package.json`).
Root cause of the four earlier 403s, found by experiment: the
**GitHub App has no Workflows permission**, so any tree containing
`.github/workflows/*.yml` fails with `403 Resource not accessible by
integration` on `git/trees`. Evidence: a 1-file push of README.md to a
test branch succeeded; the 65-file push (with `ci.yml` +
`release.yml`) failed; the 63-file push without the workflows
succeeded. The two workflow files must be added via the GitHub
website (or by anyone with a git push). A test branch
`muse-write-test` (1 commit, README only) remains on the remote —
delete it on the website. Sync record with both pushes lives at
`~/workspace/smart-academy-feasibility-platform.muse-github-snapshot-sync.json`
(never commit it — it sits outside the repo).

**Then Muse pushes the snapshot** (connector `push_files`). Two hard
limits of that route, both disclosed to the owner:

- **Text files only.** The snapshot manifest is prepared (65 files,
  ~830 KB, all validated UTF-8:
  `~/workspace/smart-academy-feasibility-platform.paths`). The 19
  binary files **cannot** be pushed this way (the connector rejects
  non-UTF-8 content): `docs/academic/*.pdf` (3 lecture PDFs),
  `docs/financial-model/*.xlsx`, `docs/implementation/*.pdf`,
  `reports/samples/screenshots/*.png` (14). They stay local; the owner
  can drag them into the repo on the GitHub website afterwards, or
  leave them in the workspace copy of the blueprint.
- **One snapshot commit, not the 14-commit history.** `push_files`
  creates a single commit; the local history (placeholder identity
  `Muse <muse@local>` on commits before this step) is preserved only
  in the local repo. Full history on GitHub would need a `git push`
  with CLI auth, which this environment does not have — never start a
  separate `gh auth login` / PAT flow for it.

**Milestones and tags are NOT available through the connector** (the
live tool catalogue has no create-milestone, create-tag or
create-release tool). They must be created on the GitHub website or
via `gh` CLI. Seed issues CAN be created via the connector
(`issue_write`) once the repo exists.

**Done already:** local git identity set to `Abdelrhman-Zaki`
<139129156+Abdelrhman-Zaki@users.noreply.email> (applies to new
commits; earlier commits keep the placeholder identity — history was
not rewritten). `CODEOWNERS` set to `@Abdelrhman-Zaki`.

Until a push is verified: **nothing has been pushed or backed up to
GitHub.** Local Git commits are the only version history. Do not describe
the work as "backed up to GitHub" until a push is verified.

## Completed

- [x] Stage 0 — Workspace audit; v1.1 artifacts located and verified as spec.
- [x] Stage 1 — Project foundation: Next.js 16, strict TS, Tailwind v4,
      Vitest, Recharts; layout + sidebar navigation (14 screens); design
      system from Blueprint tokens; `tsc --noEmit` clean on foundation.
- [x] Study store + v1.1 baseline data (scenarios, A–K, investment,
      risks R-01–R-08, gates G-1–G-5, sources S1–S8).
- [x] GitHub governance (local): repo initialized on `main`, `.gitignore`,
      CI + release workflows, PR/issue templates, README, CHANGELOG,
      CONTRIBUTING, ADRs, reference docs copied under `docs/`.
- [x] Stage 2 — Calculation engines + mathematical test suite. **129/129
      Vitest pass, `tsc --noEmit` clean** (verified by re-running on `main`,
      5 Dec 2026 19:40 EET). Merged to `main` as `eac6e44`
      (`feature/mathematical-engines`). Findings E-01–E-06 recorded in
      `docs/quality-assurance/engine-findings.md` — most important: E-01
      Lecture 4 technical minimum is **15 days**, not the 17-day economic
      stopping point; E-02 workbook Nonlinear B23 mislabels C″ as π″
      (correct π″(3) = −10). UI workstreams must display both L4 values
      and use `secondDerivativeProfit`.
- [x] Stages 3–5 — All 14 UI modules. Business: Overview, Market,
      Technical, Financial Simulator, Scenarios (`475d7fd`,
      `feature/business-modules`). Academic: Location, Nonlinear,
      Scheduling Studio, Gantt, Network, PERT, Crashing (`c27c7d6`,
      `feature/academic-modules`). Risk + Final Report + persistence
      wiring (`58aecb6`, `feature/risk-reporting`). All merged to `main`
      with `--no-ff`.
- [x] Stage 6 — QA. **129/129 tests, `tsc` clean, ESLint clean,
      production build succeeds, 14/14 screens render with zero console
      errors**, workbook-parity spot checks pass, screenshots of every
      screen + 19-page sample PDF in `reports/samples/`.
      `reports/IMPLEMENTATION-REPORT.md` written. QA fixes: React 19
      hooks restructure, report hydration error, responsive network
      diagram, chart animations disabled for deterministic rendering.
      Market-range low end (USD 309m) verified in Blueprint §2.2
      (IMARC, 2024) — the flag is closed.

## In progress

| Work | Owner | Evidence |
| --- | --- | --- |
| GitHub Pages enable (owner, 1 min) + workflows/binaries upload, test-branch delete, milestones/tags | Owner | This file |

## Pending (in order)

1. ~~Engines land → commit → PR~~ — DONE (`eac6e44`, PR deferred until
   the GitHub remote exists).
2. ~~UI workstreams~~ — DONE (merged `adb54ec`, `9d27f09`, `f9c6724`).
3. ~~QA stage~~ — DONE (see "Last verified tests" and
   `reports/IMPLEMENTATION-REPORT.md`).
4. GitHub: ~~repo created, snapshot pushed (`e12316b`)~~ — DONE except:
   upload `.github/workflows/ci.yml` + `release.yml` via the website
   (App has no Workflows permission); upload the 19 binary files via
   the website; delete test branch `muse-write-test`; seed issues via
   the connector (DONE — #1–#4 open); milestones and tags on the GitHub
   website (connector has no tools for them); tag `v0.1.0` (foundation
   + engines) and `v0.2.0` (full UI) once the owner accepts the build.
5. GitHub Pages: static export pushed to `gh-pages` (`135d5a9`, 96
   files, verified). Owner enables Pages: repo Settings → Pages →
   Source branch `gh-pages`, folder `/ (root)` → Save. Live URL:
   https://abdelrhman-zaki.github.io/smart-academy-feasibility-platform/
   (allow ~1 min after enabling). Re-publish after code changes by
   rebuilding the export in `~/workspace/.sa-pages-build` (throwaway
   copy with `output: 'export'` + `basePath`) and pushing `out/` to
   `gh-pages` via the connector (manifest excludes `*.woff2`).
5. Release milestones: `v0.2.0` Engines → `v0.3.0` Financial Modules →
   `v0.4.0` Scheduling/Academic → `v0.5.0` Full Integration → `v0.6.0`
   Reporting/Persistence → `v0.9.0` Release Candidate → `v1.0.0` Verified MVP.

## Milestones (to create on GitHub after authorization)

1. Project Foundation · 2. Design System and UX · 3. Mathematical Engines ·
4. Financial Modules · 5. Academic Project Management Modules ·
6. Business Feasibility Modules · 7. Reporting and Persistence ·
8. Integration and Testing · 9. MVP Release.

## Known issues / limitations

- CI workflow references only scripts that exist (`tsc`, `eslint`, `npm test`,
  `npm run build`). `release.yml` triggers only on `v*.*.*` tag pushes.
- The 220 paid enrolments/month Year-1 figure remains an **assumption**
  until gate G-4 passes; the app must never present it as validated demand.
- Chart entrance animations are deliberately disabled
  (`isAnimationActive={false}` on all 15 Recharts elements) so charts
  render deterministically in screenshots and print/PDF.
- Mobile layout is responsive but was verified at desktop width only;
  no mobile-width screenshots were taken.
- GitHub push via the connector is a **single text-only snapshot commit**:
  19 binary files (lecture PDFs, workbook, blueprint PDF, screenshots)
  cannot be pushed that way, and the 14-commit local history is not
  reproduced on GitHub. See "GitHub authorization" above.
- The Muse GitHub App has **no Workflows permission**: any snapshot
  containing `.github/workflows/*.yml` fails with 403 on `git/trees`.
  Exclude workflow files from connector snapshots; add them via the
  GitHub website. A test branch `muse-write-test` remains on the
  remote — delete it on the website.
- Local `main` is 2 commits ahead of the remote snapshot (status docs
  after the push); the next connector snapshot syncs them.
- `localhost:3100` on this VM is **not reachable from the owner's
  devices** (Safari on the owner's phone returned "can't connect").
  Tunnels were tried and blocked by the VM egress proxy (cloudflared
  TLS failure, localtunnel client silent, SSH-based tunnels blocked).
  The public route is GitHub Pages (see pending item 5).
- Pages export excludes the 7 `*.woff2` Inter font files (binary —
  connector accepts UTF-8 only), so the Pages site uses system fonts
  until the owner uploads those 7 files to `gh-pages` via the website
  (`_next/static/media/`).
- `gh` CLI is not logged in; only the Muse GitHub connector has access.
  Milestones and tags cannot be created through the connector.

## Last verified tests

- Foundation `npx tsc --noEmit`: clean (5 Dec 2026, 19:22 EET).
- ESLint on `app/layout.tsx`, `lib/types.ts`: clean.
- Engine suite: **129/129 pass** (5 files), `tsc --noEmit` clean —
  re-verified on `main` 5 Dec 2026, 19:40 EET.
- Full QA (5 Dec 2026, ~20:00 EET, on `main` after all merges):
  `npm test` 129/129; `npx tsc --noEmit --incremental false` clean;
  `npx eslint app lib components` clean; `npm run build` succeeds
  (17 routes prerendered); production server serves all 14 screens
  HTTP 200 with **zero console/page errors** (headless Chromium,
  1440×900); workbook-parity spot checks pass (Base Y1 profit
  1,329,600; break-even 103; payback 7.45 mo; ROI 864.8%; A–K 72 d;
  crashing optimum 62 d); print-to-PDF verified (19-page A4 sample).
- Vitest `@/` alias added to `vitest.config.ts` so UI/test code may use
  `@/` imports (engines used relative imports before this fix).

## Recovery (session resume)

1. `git status`, `git log --oneline -10`, `git branch -a`.
2. If a remote exists: `git fetch --all --prune`, compare local/remote.
3. Read this file, `README.md`, `CHANGELOG.md`.
4. Run `npm test` and `npx tsc --noEmit` to re-verify claimed state.
5. Never force-push, never `reset --hard`, never `clean -fd` without
   explicit owner authorization. Preserve all valid work.
