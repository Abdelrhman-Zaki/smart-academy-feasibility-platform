# Contributing — Smart Academy Feasibility Study Platform

## Scope guard

This repository is the **independent feasibility-study platform only**.
Never modify the existing Smart Academy educational application, its
backend, database, migrations, environment files or deployments from here.
Never add LMS features (enrolment, video playback, learning dashboards,
educational payments) — those require a new owner decision (Blueprint OD-07).

## Before every task (mandatory)

1. Verify the project root is `smart-academy-feasibility-platform/`.
2. Run `git status`; inspect the current branch and recent commits.
3. Fetch remote updates (`git fetch --all --prune`) when a remote exists.
4. Read `docs/PROJECT-STATUS.md` and the related GitHub Issue.
5. Confirm the exact files and modules the task should change.
6. Never assume a previous session finished a task — use Git and test evidence.

## Branches

`main` is the stable integration branch. Work on a feature branch:

| Type | Pattern | Example |
| --- | --- | --- |
| Feature | `feature/<short-description>` | `feature/financial-engine` |
| Bug fix | `fix/<short-description>` | `fix/cpm-backward-pass` |
| Refactor | `refactor/<short-description>` | `refactor/derived-selectors` |
| Docs | `docs/<short-description>` | `docs/architecture` |
| Tests | `test/<short-description>` | `test/location-lecture-6` |

One branch = one coherent change. Do not mix unrelated functionality.
Inspect existing local and remote branches before creating one.

## Commits

Conventional Commits, one logical unit per commit:

- `feat(financial): implement dynamic contribution calculations`
- `fix(cpm): correct backward pass and slack calculations`
- `feat(pert): implement project completion probability`
- `feat(crashing): implement economic crashing optimization`
- `test(location): verify lecture site-selection example`
- `refactor(dashboard): centralize derived financial selectors`
- `docs(architecture): document application data flow`
- `chore(ci): configure GitHub Actions`

Before committing: inspect `git status` and `git diff --cached`, search
staged files for secrets, and confirm staged changes belong to the task.
Never commit build artifacts, `node_modules/`, `.next/`, or `.env` files.
Never use `git reset --hard`, `git clean -fd`, or force-push without
explicit owner authorization.

## Verification gates (must pass before any merge)

```bash
npx tsc --noEmit
npx eslint app lib components
npm test
npm run build
```

A failing FIN/PM/LOC/NL mathematical test blocks release. Do not report
PASS unless the test was executed. Do not hide failed tests — record them
in the PR and in `docs/PROJECT-STATUS.md`.

## Pull requests

Significant feature branches merge via PR to `main` with: summary, related
issue, requirements satisfied, files changed, tests executed with actual
results, known limitations, and screenshots for UI changes. Required CI
checks must pass. Never bypass branch protection; never merge with failing
mandatory tests. Solo review-and-merge is allowed only after the same gates
pass. After merging, verify `main` contains the merge, update
`docs/PROJECT-STATUS.md`, and delete the feature branch only when safe.

## Mathematics rules

- Engines are pure TypeScript — no React, no arithmetic in components.
- Money keeps full precision internally; rounding only at display.
- Every engine function states its formula and test IDs in a TSDoc comment.
- Workbook parity: app figures must equal Financial Model v1.1 figures.
  A discrepancy is reported, never silently resolved.
- Lecture examples are transcribed as written; board arithmetic errors are
  shown alongside corrected values (Blueprint §3.5, D1–D6).

## Security

Never commit secrets (API keys, tokens, passwords, certificates, database
credentials, student/customer personal data). A private repository is not
permission to upload secrets. If a secret is committed: stop pushing,
report it, rotate the credential, and follow an approved history-remediation
procedure — removing it from the latest file is not enough.
