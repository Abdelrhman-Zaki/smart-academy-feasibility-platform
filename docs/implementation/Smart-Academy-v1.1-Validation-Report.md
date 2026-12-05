# Smart Academy — Blueprint v1.1: Final Mathematical Validation Report

**Date:** 5 December 2026
**Scope:** Smart-Academy-Blueprint-v1.1.pdf (74 pages) and Smart-Academy-Financial-Model-v1.1.xlsx (14 sheets).
**Method:** independent recomputation by script (`.src/v11/verify_v11.py`, graph-based CPM engine with cycle detection, PERT, crashing simulator, nonlinear solver, financial model) against the transcribed lecture PDFs; LibreOffice recalculation of the workbook; render audit and visual inspection of every revised PDF page.
**Result: all verification assertions passed; workbook 82/82 checks PASS; PDF render audit passed.**

---

## 1. Lecture transcription (source of truth)

All 13 pages of the three supplied PDFs are CamScanner images (no extractable text) and were inspected visually at 150–300 dpi:

| File | Pages | Content |
|---|---|---|
| Project Management Lectures.pdf | 8 | Lectures 1–4: Gantt/network, CPM, PERT, crashing |
| Lecture 5.pdf | 3 | Linear and nonlinear cost analysis |
| Lecture 6.pdf | 2 | Site selection, crossover, taxi operating cost |

Transcribed examples, formulas, inputs, units and expected results are reproduced in §3 of the blueprint. Nothing was replaced by a generic textbook example.

---

## 2. Financial model verification

Variable cost is a live formula: **v(P) = 180 + 44 + 0.03P**.

| Scenario | Price | v | Contribution | Y1 profit | 3-yr profit | Break-even | Payback | Net ROI (3-yr) | Gross ratio |
|---|---|---|---|---|---|---|---|---|---|
| Conservative | 1,100 | 257 | 843 | 365,400 | 2,502,324 | 114/mo | 18.72 mo | 203.3% | 303.3% |
| **Base** | **1,200** | **260** | **940** | **1,329,600** | **7,959,360** | **103/mo** | **7.45 mo** | **864.8%** | **964.8%** |
| Optimistic | 1,250 | 261.5 | 988.5 | 2,334,600 | 14,121,000 | 104/mo | 4.24 mo | 1,611.6% | 1,711.6% |

- Business investment **I₀ = EGP 825,000** (items 750,000 + 10% contingency 75,000). Platform budget **EGP 420,000** is separate and is not part of I₀.
- Net ROI = (cumulative operating profit − I₀) / I₀. Base annualised equivalent ≈112.9%/yr (compound, reference only).
- Sensitivity (Base Year-1 profit EGP 1,329,600): price ±10% → **±307,296** (±23.1%); volume ±10% → ±248,160; fixed ±10% → ∓115,200; variable ±10% → ∓68,640.
- Break-even at other prices (fee-linked): EGP 900 → 148/mo (v 251); EGP 1,000 → 129/mo (v 254); EGP 1,500 → 78/mo (v 269).
- Cumulative cash after I₀: Year 1 **504,600**; Year 2 **3,075,000**; Year 3 **7,134,360**.
- Payback is computed monthly across all three years (first non-negative cumulative-cash month, interpolated within the month) — not from a single-year average.

## 3. Project-management verification

### 3.1 A–K build network (72 working days)
Per-activity ES/EF/LS/LF/slack verified exactly against the audit's expected table:

| Act | ES | EF | LS | LF | Slack | Critical |
|---|---|---|---|---|---|---|
| A | 0 | 5 | 0 | 5 | 0 | Yes |
| B | 5 | 13 | 5 | 13 | 0 | Yes |
| C | 13 | 19 | 19 | 25 | 6 | No |
| D | 13 | 20 | 13 | 20 | 0 | Yes |
| E | 20 | 30 | 20 | 30 | 0 | Yes |
| F | 20 | 25 | 25 | 30 | 5 | No |
| G | 30 | 48 | 30 | 48 | 0 | Yes |
| H | 25 | 39 | 34 | 48 | 9 | No |
| I | 48 | 60 | 48 | 60 | 0 | Yes |
| J | 60 | 68 | 60 | 68 | 0 | Yes |
| K | 68 | 72 | 68 | 72 | 0 | Yes |

Critical path **A–B–D–E–G–I–J–K**, duration **72 working days**. The workbook's backward pass was fixed in v1.1 (LF from successor LS) and now reproduces this table exactly. Cycle detection verified (A↔B cycle rejected with the cycle named). PERT: expected **73.50 days**, σ **2.72**, P(≤75 d) = **70.9%**, P(≤70 d) = 9.9%.

### 3.2 Lecture 1 — bank branch (20 weeks)
Activities a 8, b 4, c 9 (after b), e 6 (after a), d 11 (after a), f 3 (after e), g 1 (after d, c, f). Paths: a–e–f–g 18, **a–d–g 20 (critical)**, b–c–g 14. Path slacks 2 / 6. Per-activity slacks: a 0, b 6, c 6, e 2, d 0, f 2, g 0. Sequential total 42 weeks; Gantt total 20 weeks.

### 3.3 Lecture 2 — CPM exercise (33 weeks)
Critical path **A–C–D–I–J**, duration **33 weeks**. Full table verified: A 0/5/0/5/0; B 5/12/8/15/3; C 5/13/5/13/0; D 13/15/13/15/0; E 0/3/16/19/16; F 3/9/19/25/16; G 0/1/13/14/13; H 1/3/14/16/13; I 15/25/15/25/0; J 25/33/25/33/0; K 3/20/16/33/13. Matches the classroom solution page exactly.

### 3.4 Lecture 3 — PERT
- **Example 1** (target 26 weeks): a–f–g–c Te 22.17, σ 1.14, Z 3.35, P ≈ 1.00; **a–b–c Te 24.50, σ 1.28, Z 1.17, P 0.88** (critical); d–e–c Te 17.33 (board writes 17.34 from rounded Te values), σ 0.78, Z 11.09, P ≈ 1.00. Lecturer's joint probability (product) = **88%**; critical-path-only probability is also 88%.
- **Example 2** (days): critical path **1–2–5–6**, Te **18.17** (lecturer uses rounded Te values and writes 18), σ **0.90**, Z(20 d) = **2.04**, P ≈ **98%**. The classroom sheet asks for P(20 days) but does not show the final step; 98% is a derived verification, flagged as such.

### 3.5 Lecture 4 — economic crashing
Benefit **$1,000/day**. Slopes: b 500, c 300, d 700, e 600, f 800; a cannot crash. Steps: crash c → 19 d (net +$700); crash e → 18 d (net +$400, cumulative $1,100); crash f → 17 d (net +$200, cumulative **$1,300**). Stop: both paths critical at 18 d after step 2; cheapest joint crash (b + e) costs $1,100/day > $1,000 benefit. **Minimum duration 17 days; maximum profit $1,300.**

### 3.6 A–K crashing simulation (17 steps)
Order: A, B, B, D, D, E, E, J, J, K, I, I, I, G, G, G, G → minimum **55 days** at +EGP 181,000. Path A–B–D–E–G–I–J–K stays the sole critical path throughout (second path stays 2 days behind). At the illustrative benefit of EGP 10,000/day: **economic optimum 62 days** (10 days crashed, +EGP 89,000 cost, net **+EGP 11,000**); crashing to 55 days nets **−EGP 11,000**. Minimum duration ≠ economic optimum.

## 4. Lecture 5 — nonlinear cost verification

C(x) = 10 + 9x − 4x² + x³, Cm = 12. MC = 9 − 8x + 3x² = 12 → x = 3 (root −1/3 rejected, x ≥ 0); Profit″(3) = −10 < 0, so a maximum.

| x | C(x) | MC | AVC | ATC | R(x) | Profit |
|---|---|---|---|---|---|---|
| 0 | 10 | 9 | 9 | — | 0 | −10 |
| 1 | 16 | 4 | 6 | 16.00 | 12 | −4 |
| 2 | 20 | 5 | **5** | 10.00 | 24 | 4 |
| **3** | **28** | **12** | 6 | 9.33 | 36 | **8** |
| 4 | 46 | 25 | 9 | 11.50 | 48 | 2 |
| 5 | 80 | 44 | 14 | 16.00 | 60 | −20 |
| 6 | 136 | 69 | 21 | 22.67 | 72 | −64 |

**Optimal volume x\* = 3; maximum profit 8; minimum AVC 5 at x = 2; total cost at x = 2 is 20; company loss at price 5 and volume 2 is −10** (exactly the fixed cost). Break-even volumes at Cm 12: ≈1.48 and ≈4.14.

## 5. Lecture 6 — location and taxi verification

- **Site selection:** hauling rate $1.15/m³/km, quantity 50,000 m³, period 17 weeks (board treats 17 weeks as 4 months for rent). Site A: fixed $19,000, variable $345,000, **total $364,000**. Site B: fixed $53,160 (setup $25,000 + rent $20,000 + security $480 × 17 = $8,160), variable $247,250, **total $300,410**. **Saving $63,590 (Site B).**
- **Crossover:** 19,000 + 6.90V = 53,160 + 4.945V → **V\* = 17,473 m³** (total $139,560). With the board's rounded coefficients (6.9V vs 4.9V): 17,080 m³. The board's written "17.44 m³" does not reproduce from its own equation (discrepancy D3).
- **Taxi:** fixed 2,900 LE/yr (garage 600 + insurance/taxes 300 + depreciation 2,000). Per-km components sum to 0.447 LE/km; board states the rate as 0.44 LE/km. Corrected at 0.44: variable 22,000, **total 24,900**, extra 2,000 km 880, **total 25,780**; cost/km 0.498 (normal) / 0.496 (extra case). Using the exact component sum 0.447: variable 22,350, total 25,250, extra 894, total 26,144; cost/km 0.505 / 0.503. The board's as-written values (22,400 / 25,300 / 898 / 26,196) contain three arithmetic slips (discrepancy D4).

## 6. Transcription discrepancies (as written vs verified)

| # | Location | As written | Verified / corrected |
|---|---|---|---|
| D1 | L3 Ex 1, activity f | Te cell reads 12.17 | Te = 6.83 — the board's own path total (22.17) uses 6.83 |
| D2 | L3 Ex 1, activity d | σ² cell unclear in scan | σ² = 0.11 — the only value consistent with path σ 0.78 |
| D3 | L6 crossover | "V = 17.44 m³" | 17,473 m³ (exact) / 17,080 m³ (rounded coefficients) |
| D4 | L6 taxi | 22,400 / 25,300 / 898 / 26,196 | At 0.44: 22,000 / 24,900 / 880 / 25,780; at 0.447: 22,350 / 25,250 / 894 / 26,144 |
| D5 | L1 Gantt | Bar for c appears to start at week 0 | c runs weeks 4–13 (after b) — proved by the network diagram |
| D6 | L1, v1.1 pre-delivery model | — (modelling, not board) | c and f were first modelled as dangling (LF = 20; slacks 7 and 3). The board's network diagram shows c→g and f→g, so LF(c) = LF(f) = LS(g) = 19 and slacks are 6 and 2. Corrected before delivery; workbook checks PM-33/PM-34 added. The 80/80 pre-delivery recalc did not catch this because no check asserted activity a's or f's slack. |

Policy: a discrepancy is never fixed by editing the transcription. The as-written value stays in the blueprint and workbook, the corrected value is derived in the open with its arithmetic shown, and the test register asserts the corrected value.

## 7. Workbook recalculation

- Method: the delivered `.xlsx` was copied and recalculated by LibreOffice headless; the Checks sheet was then read with formulas evaluated.
- **Result: 82 checks, 82 PASS, 0 FAIL.** Check IDs are unique (FIN-01–14, PM-01–08/12–34, LOC-01–06, NL-01–03). Every check recomputes a blueprint figure from the workbook's own live formulas, including one row per CPM activity.
- The v1.0 audit finding was confirmed as real during this work: the v1.0 workbook's LS/LF/slack values were wrong while its PDF table was right.

## 8. PDF render audit

- Renderer: Chrome headless shell (Puppeteer) printing the built HTML (charts inlined as data URIs) to A4 with CSS page size and zero margins.
- **74 pages, 74 `.page` divs, 0 spills** (page count equals div count; no page is a continuation of a previous div).
- **No empty pages** (every page carries ≥40 characters of extractable text).
- **Footers verified:** every page 2–74 carries "p. N" matching its actual PDF page; Contents ranges (pp. 4–5, 6–7, 8–11, 12–26, 27–35, 36–40, 41–43, 44–45, 46–60, 61–62, 63–65, 66, 67, 68, 69–71, 72–74) match the rendered pagination.
- **Images:** 11 embedded chart images at 229–485 ppi (print resolution).
- **Visual inspection:** every revised page was read as a rendered image — cover, executive summary, all six new §3 pages, §3.5, mapping pages, §4.3/4.4/4.5/scenarios/4.8/4.9/4.10, Modules 7–11, all revised and all three new mockups, §10 split pages, §15 source pages. Defects found and fixed during inspection: two §3/§10 page spills (split into separate pages), Module 9 body paragraph misplaced after Modules 10–11, L4 stop-row wording, cover KPI wrap, D-number wrapping, FIN row ordering, "Four" vs "Six" discrepancy counts, Module 11 D4 reference, roadmap FIN/PM/LOC/NL suite labels. The final render above is the inspected one.

## 9. What was NOT verified / remains assumed

- **220 paid enrolments/month in Year 1 (Base) remains an assumption** until the G-4 demand experiment (landing-page / waitlist) validates it. No feasibility conclusion in this release depends on treating it as fact.
- All financial inputs (price, instructor share, support/materials, fixed costs, growth rates, investment items) are **illustrative assumptions** until Gates G-1–G-5 pass (written quotations, gateway fee schedule, priced content plan, demand test, legal/tax confirmation).
- The EGP 10,000/day crashing benefit rate is an **illustrative, owner-set input** (OD-09); the economic optimum moves with it (at EGP 15,000/day the optimum is the 55-day minimum, net +EGP 74,000; at EGP 8,000/day it is 71 days at net EGP 0).
- Market figures are commercial forecasts with differing definitions; confidence ratings are in §15.1.
- The Lecture 3 PERT Example 2 final probability (≈98%) is a **derived verification**, not a board value — the classroom sheet stops before the final step.
- NPV/IRR are not computed: no approved discount rate exists.

## 10. Conclusion

Version 1.1 is **mathematically consistent and academically faithful to the supplied lecture files**. Every audit correction was implemented, recomputed, and tested; every classroom example is a permanent acceptance dataset in the workbook and in the blueprint's test register; no check is reported PASS for an untested calculation. The feasibility recommendation remains **conditionally feasible** — the corrections change the size of the investment and the speed of payback, not the fact that the case stands or falls on enrolment.
