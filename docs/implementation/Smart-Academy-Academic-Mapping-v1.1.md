# Smart Academy — Academic Mapping Matrix v1.1

**Version 1.1 — 5 December 2026. Supersedes the v1.0 matrix.**
**Sources:** the three lecture PDFs supplied 5 December 2026, inspected page by page:
- `Project Management Lectures.pdf` — 8 pages, Lectures 1–4
- `Lecture 5.pdf` — 3 pages, cost analysis
- `Lecture 6.pdf` — 2 pages, location and operating cost

**Status: OD-01 CLOSED.** Every concept below is traced to a specific lecture page, a module, a user interaction, a mathematical output, and a verification test case. Six transcription discrepancies (D1–D6) are listed at the end; corrected values are used, as-written values are shown alongside.

---

## 1. Scheduling — Lectures 1–4 (Module 7, Scheduling Studio)

| Academic concept | Lecture | Module | User interaction | Mathematical output | Verification |
|---|---|---|---|---|---|
| Activity definition & dependencies | 1–4 | 7 Scheduling Studio | Add / edit activities & predecessors | Validated activity list; cycle rejection | PM-01, PM-05 |
| Gantt chart | 1 | 7 | View, filter by path | Bars ES→EF on a week/day scale | PM-01, PM-20 |
| Network diagram | 1 | 7 | Inspect node, trace path | Nodes, arrows, critical path | PM-01, PM-20 |
| ES / EF / LS / LF / Slack | 1–4 | 7 | Table + node detail | Forward & backward pass values | PM-01, PM-16–21 |
| Critical path | 1–4 | 7, 12 | Highlight toggle | Longest path; zero-slack set | PM-01, PM-16 |
| Bank-branch worked example (Gantt + network + path slacks) | 1 | 7 | Load as dataset | Paths 18 / 20 / 14 wks; path slacks 2 / 6; activity slacks b 6, c 6, e 2, f 2 | PM-20/21/33/34 |
| PERT: To / Tm / Tp, Te, σ, σ² | 3 | 7 | Enter 3 estimates per activity | Te, σ, path variance | PM-02, PM-22–25 |
| Deadline probability & Z-score | 3 | 7 | Enter target date | Z and P(finish by target) | PM-02, PM-22–25 |
| Time crashing & cost slope | 4 | 7 | Crash simulator, 1 day at a time | New duration, extra cost, new CP | PM-03, PM-26/27 |
| Economic crashing — benefit / day, stop condition | 4 | 7 | Set benefit/day; crash step by step | Net benefit per day; optimal stop | PM-03, PM-07, PM-30–32 |
| Multiple critical paths | 4 | 7 | Warning when slack < 3 d | All zero-slack paths listed | PM-04, PM-07 |

### Classroom datasets (permanent acceptance tests)

- **Lecture 1 — bank branch.** a 8, b 4, c 9 (after b), e 6 (after a), d 11 (after a), f 3 (after e), g 1 (after d, c, f). Sequential 42 wks; Gantt 20 wks; critical path a–d–g. Paths a–e–f–g 18, a–d–g 20, b–c–g 14; path slacks 2 / 6.
- **Lecture 2 — CPM exercise.** "Precedes" = successors. Duration 33 weeks; critical path A–C–D–I–J. Full ES/EF/LS/LF/slack table in §3.2 of the blueprint (workbook CPM-PERT rows 40–50).
- **Lecture 3 — PERT Example 1.** Paths a–f–g–c (Te 22.17, σ 1.14), a–b–c (Te 24.50, σ 1.28, critical), d–e–c (Te 17.34 as written / 17.33 exact, σ 0.78). Target 26 weeks: Z 3.35 / 1.17 / 11.09; P ≈ 1.00 / 0.88 / 1.00; joint (product) 88%.
- **Lecture 3 — PERT Example 2.** Node pairs (To, Tm, Tp): 1–2 (6, 8, 10); 1–3 (6, 6, 7); 1–4 (4, 6, 12); 2–5 (5, 6, 8); 3–5 (6, 7, 9); 3–6 (8, 11, 14); 4–6 (7, 10, 14); 5–6 (3, 4, 5). Critical path 1–2–5–6, Te 18.17 days (lecturer writes 18), σ 0.90, P(≤20 d) ≈ 98% (derived).
- **Lecture 4 — economic crashing.** Benefit $1,000/day. Slopes b 500, c 300, d 700, e 600, f 800; a cannot crash. Crash c → 19 d (+$700), e → 18 d (+$1,100 cumulative), f → 17 d (+$1,300 cumulative); stop — joint crash (b + e) $1,100/day > benefit. Minimum 17 days; maximum profit $1,300.

---

## 2. Cost analysis — Lecture 5 (Modules 4 and 10)

| Academic concept | Lecture | Module | User interaction | Mathematical output | Verification |
|---|---|---|---|---|---|
| Fixed / variable / total cost | 5 | 4 Simulator | Edit cost inputs by category | C(x) = F + V(x) | FIN-01 |
| Unit cost & marginal cost | 5 | 4 | Change volume slider | UC = C/x; MC = dC/dx | FIN-02 |
| Revenue, profit, loss | 5 | 4 | Change price / volume | R = P·x; Profit = R − C | FIN-03 |
| Maximum profit / min. acceptable price | 5 | 4 | Price explainer panel | Capacity note; P ≥ v short-run | FIN-04 |
| Nonlinear cost function (MC = MR, max profit, min AVC, loss) | 5 | 10 Nonlinear | Enter coefficients & price | x*, max profit, min AVC, loss | NL-01/02/03 |
| Break-even (paid enrolments & revenue) | 5 | 4, 1 | Break-even panel | x* = F/(P−v); R* = F/(1−v/P) | FIN-05 |

### Classroom dataset (permanent acceptance test)

- **Lecture 5 — nonlinear example.** C(x) = 10 + 9x − 4x² + x³, Cm = 12. MC = 9 − 8x + 3x² = 12 → x = 3 (root −1/3 rejected, x ≥ 0); Profit″(3) = −10 < 0, maximum. **Maximum profit 8. Minimum AVC 5 at x = 2** (AVC = 9 − 4x + x²). Total cost at x = 2 is 20. **Company loss at price 5, x = 2 is −10** (the fixed cost). Break-even volumes at Cm 12: ≈1.48 and ≈4.14.
- **Lecture 5 — linear model.** C(x) = D(x) + b; Cu = C(x)/x; MC = dC/dx; Profit = x[Cm − C(x)/x]. Smart Academy's monthly model is C(x) = 96,000 + 260x (x = paid enrolments/month). Both models are retained; they serve different purposes.

---

## 3. Location — Lecture 6 (Modules 6 and 11)

| Academic concept | Lecture | Module | User interaction | Mathematical output | Verification |
|---|---|---|---|---|---|
| Location total-cost comparison | 6 | 6 Location | Enter setup / rent / transport | 12-mo totals; difference | LOC-01 |
| Transport cost (distance × rate) | 6 | 6 | Distance & trips inputs | Monthly transport cost | LOC-01 |
| Break-even volume between sites | 6 | 6 | Conditional panel | Computed only if per-unit differs | LOC-02 |
| Location crossover quantity | 6 | 11 Location & Transport | Enter 2+ sites, fixed & variable | V* where totals are equal | LOC-04 |
| Taxi operating cost per km | 6 | 11 | Enter fixed & per-km costs | Cost/km; totals at stated distance | LOC-05 |

### Classroom datasets (permanent acceptance tests)

- **Lecture 6 — highway site selection.** Rate $1.15/m³/km, quantity 50,000 m³, period 17 weeks (board treats 17 weeks as 4 months for rent). Site A: fixed $19,000, variable $345,000, **total $364,000**. Site B: fixed $53,160, variable $247,250, **total $300,410**. **Saving $63,590 (Site B).** Crossover: 19,000 + 6.90V = 53,160 + 4.945V → **V\* = 17,473 m³** ($139,560); with the board's rounded coefficients, 17,080 m³.
- **Lecture 6 — taxi operating cost.** Annual distance 50,000 km. Fixed 2,900 LE/yr (garage 600 + insurance/taxes 300 + depreciation 2,000). Per-km components: gasoline 0.12, oil 0.02, tires 0.027, depreciation 0.15, repairs 0.03, driver 0.10 (sum 0.447; board states 0.44). Corrected at 0.44: variable 22,000, **total 24,900**, extra 2,000 km 880, **total 25,780**; cost/km 0.498 / 0.496 LE. At the exact component sum 0.447: 22,350 / 25,250 / 894 / 26,144; cost/km 0.505 / 0.503 LE.
- **Business location scenario (separate).** Site A (New Cairo) EGP 859,680 vs Site B (6th of October City) EGP 736,320 over 12 months; Site B cheaper by EGP 123,360. Optional appendix to the online-only model.

---

## 4. Feasibility-study practice (not a named lecture topic)

| Academic concept | Lecture | Module | User interaction | Mathematical output | Verification |
|---|---|---|---|---|---|
| ROI / payback / margin | —* | 4, 5, 1 | Scenario comparison | Net ROI, gross ratio, payback (months), margin % | FIN-06/13/14 |
| Scenario & sensitivity analysis | —* | 5 | Switch / edit scenarios | Profit & payback per scenario | FIN-07/12 |

\* ROI, payback and sensitivity are standard feasibility-study practice rather than a named lecture topic; they are included because a feasibility recommendation cannot be made without them, and are labelled as such so the evaluator can judge their place in the course.

---

## 5. Transcription discrepancies

| # | Location | As written | Verified / corrected |
|---|---|---|---|
| D1 | L3 Ex 1, activity f | Te cell reads 12.17 | Te = 6.83 — the board's own path total (22.17) uses 6.83 |
| D2 | L3 Ex 1, activity d | σ² cell unclear in scan | σ² = 0.11 — the only value consistent with path σ 0.78 |
| D3 | L6 crossover | "V = 17.44 m³" | 17,473 m³ (exact) / 17,080 m³ (rounded coefficients) |
| D4 | L6 taxi | 22,400 / 25,300 / 898 / 26,196 | At 0.44: 22,000 / 24,900 / 880 / 25,780; at 0.447: 22,350 / 25,250 / 894 / 26,144 |
| D5 | L1 Gantt | Bar for c appears to start at week 0 | c runs weeks 4–13 (after b) — proved by the network diagram |
| D6 | L1, v1.1 pre-delivery model | — (modelling, not board) | c and f were first modelled as dangling (LF = 20; slacks 7 and 3). The board's network diagram shows c→g and f→g, so LF(c) = LF(f) = LS(g) = 19 and slacks are 6 and 2. Corrected before delivery; checks PM-33/34 added |

**Gap log:** no lecture concept is unmapped. OD-01 closed 5 December 2026 after page-by-page verification of the three supplied PDFs.

---

## 6. Where each mapping lives

- **Blueprint:** §3.4 (mapping matrix), §3.1–§3.3 (worked examples), §3.5 (discrepancies), §10 (test register).
- **Workbook:** CPM-PERT (Lectures 1–2), PERT-L3 (Lecture 3), Crashing (Lecture 4 + A–K), Nonlinear (Lecture 5), Location-L6 (Lecture 6), Mapping (this matrix), Checks (82 checks, all PASS).
- **Verification:** `.src/v11/verify_v11.py` (all assertions passed) and `.src/v11/v11_values.json` (verified values).
