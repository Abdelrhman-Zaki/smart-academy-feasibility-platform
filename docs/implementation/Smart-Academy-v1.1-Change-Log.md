# Smart Academy — Blueprint v1.1 Change Log

**Version 1.1 — 5 December 2026. Supersedes v1.0 (5 December 2026).**
**Basis:** independent audit of v1.0 plus page-by-page verification against the three original lecture PDFs supplied 5 December 2026 (`Project Management Lectures.pdf`, `Lecture 5.pdf`, `Lecture 6.pdf`).

This is a correction and verification release, not a new application implementation. No application code was written and no existing Smart Academy project was modified.

---

## 1. Academic verification — OD-01 CLOSED

- The three lecture PDFs were inspected page by page as images (all 13 pages are CamScanner scans; no extractable text) and every classroom example was transcribed and recomputed.
- **OD-01 is closed.** §3.1–§3.4 now contain the actual classroom examples with original units, numbers and wording:
  - Lecture 1: bank-branch Gantt + network (7 activities, 20 weeks, critical path a–d–g, path slacks 2 / 6).
  - Lecture 2: CPM exercise (11 activities, 33 weeks, critical path A–C–D–I–J, full ES/EF/LS/LF/slack table).
  - Lecture 3: PERT Example 1 (three paths, target 26 weeks, joint probability 88%) and Example 2 (node-pair network, critical path 1–2–5–6, Te 18.17 days, P(≤20 days) ≈ 98% — derived; the classroom sheet stops before the final step).
  - Lecture 4: economic time-crashing exercise (benefit $1,000/day, minimum 17 days, maximum profit $1,300, stop condition).
  - Lecture 5: linear cost analysis plus the nonlinear example C(x) = 10 + 9x − 4x² + x³ (optimum x = 3, maximum profit 8, minimum AVC 5 at x = 2, loss −10 at price 5 / x = 2).
  - Lecture 6: highway site selection (Site A $364,000 vs Site B $300,410, crossover 17,473 m³) and the taxi operating-cost example.
- New §3.5 documents **six transcription discrepancies** (D1–D6) with as-written and corrected values shown side by side; corrected values are used everywhere.
- The academic mapping matrix (§3.4) is rewritten from the source files: 4 pages, 25 concepts, Modules 10–11 added, verification IDs for every row.

## 2. CPM workbook backward pass — FIXED (audit §2)

- **Defect (confirmed real):** the v1.0 CPM-PERT sheet computed LF from successor **LF** values instead of successor **LS** values. The v1.0 PDF table was correct; the workbook was wrong, and v1.0's checks only tested the project duration, so the error was not caught.
- **Fix:** backward pass now uses successor LS. All 11 A–K activities verified per activity (ES, EF, LS, LF, slack, critical status), not only the duration. Expected values unchanged from the v1.0 PDF: duration 72 working days, critical path A–B–D–E–G–I–J–K, slacks C 6, F 5, H 9.
- The workbook's Checks sheet now has one row per CPM activity (82 checks total, all PASS on LibreOffice recalculation).
- The scheduling engine specification (§5, Module 7) now requires a graph-based algorithm over arbitrary user-defined predecessor relationships; hardcoded row references are explicitly prohibited.

## 3. Financial model (audit §3)

### 3.1 Payment processing — live formula
- **Before:** a 3% payment-fee input existed but was not connected; variable cost was a fixed EGP 260.
- **After:** `v(P) = 180 + 44 + 0.03 × P`. At the Base price (EGP 1,200) v is still EGP 260; at EGP 1,100 it is EGP 257 and at EGP 1,250 it is EGP 261.50. Contribution margin, variable cost, break-even, monthly profit, scenario projections and sensitivity all recompute from the formula.
- **Effect:** price sensitivity falls from ±EGP 316,800 to **±EGP 307,296** (±23.1% of Base Year-1 profit). Break-even at EGP 900 / 1,000 / 1,500 is now **148 / 129 / 78** paid enrolments per month (v1.0 said 150 / 130 / 78).

### 3.2 Initial investment and contingency
- **Before:** subtotal EGP 1,170,000 + "10% contingency" EGP 107,000 (= 9.15%, not 10%) = EGP 1,277,000, including the EGP 420,000 feasibility-platform build.
- **After:** the business investment and the platform budget are **separate** (§4.3, Tables A and B):
  - **Business I₀ = EGP 825,000** (items EGP 750,000 + a true 10% contingency of EGP 75,000). The business launches on an existing hosted LMS (subscription inside fixed cost); no LMS development is charged to the business.
  - **Feasibility-platform development budget = EGP 420,000** (frontend 150,000; calculation engines 120,000; UI/UX 70,000; reporting 40,000; QA 40,000). It is **not** part of I₀.
- All ROI and payback figures now use I₀ = EGP 825,000.

### 3.3 ROI definition
- **Before:** "623.3% simple 3-year ROI" was the cumulative-profit-to-investment **gross ratio**, mislabelled as ROI.
- **After:** the two numbers are defined and shown separately — **net simple ROI = (cumulative operating profit − I₀) / I₀** and **gross ratio = cumulative operating profit / I₀**:
  - Base: net **864.8%**, gross 964.8% (annualised equivalent ≈112.9%/yr, reference only).
  - Conservative: net **203.3%**, gross 303.3%.
  - Optimistic: net **1,611.6%**, gross 1,711.6%.
- NPV and IRR remain future extensions; no discount rate is invented.

### 3.4 Enrolment terminology
- The financial unit is now consistently **"paid enrolments / month"** throughout the PDF, workbook, diagrams, mockups, formulas and KPI labels. "Students" is used only for people (personas, segments, student data). One person buying three courses is three paid enrolments.

### 3.5 Scenario paybacks — formula-driven (audit §7)
- **Before:** the Conservative scenario payback cell returned "see note".
- **After:** payback is computed monthly across all three years in the workbook (cumulative cash vs I₀, first non-negative month, interpolated within the month):
  - Base **≈7.4 months** (was ≈11.5), Conservative **≈18.7 months** (was "see note" / ≈25), Optimistic **≈4.2 months** (was ≈6.5).
- Scenario Year-1 profits corrected by the fee linkage: Conservative **EGP 365,400** (was 360,000), Optimistic **EGP 2,334,600** (was 2,358,000). Three-year profits: Conservative **EGP 2,502,324**, Base **EGP 7,959,360** (unchanged), Optimistic **EGP 14,121,000**. Break-evens: Conservative **114/mo** (was 115), Base 103/mo, Optimistic **104/mo** (was 103).
- Cumulative cash after I₀: Year 1 **EGP 504,600** (was 52,600), Year 2 **EGP 3,075,000**, Year 3 **EGP 7,134,360**.

## 4. New teaching tools (audit §4, §5, §6)

- **Module 10 — Nonlinear Cost Analysis (Lecture 5).** User-defined cost functions; total, average total, average variable and marginal cost (analytic derivative, or central-difference numerical method with a stated step); revenue, profit function, optimal volume, maximum profit, minimum acceptable price, loss analysis; second-derivative validation of critical points; feasible domain x ≥ 0. The Lecture 5 example is a permanent acceptance test (NL-01/02/03). The linear financial simulator is retained — the two models serve different purposes.
- **Module 11 — Location & Transport Analysis (Lecture 6).** Two or more locations; fixed and variable costs entered separately; total cost per site; lowest-cost alternative; crossover quantity with the equation and substituted values shown (and a plain statement when no valid crossover exists); the taxi operating-cost example as a second dataset. The optional physical-centre business scenario (§3.4) is kept separate from the classroom example.
- **Economic time crashing (Module 7 / §3.2 / §4.10).** New economics panel: benefit per day saved (owner-set, default EGP 10,000/day illustrative — OD-09), incremental cost per day, cumulative net benefit, optimal stop point, and the stop condition "crash only while benefit per day ≥ incremental cost per day". For the A–K build the **economic optimum is 62 working days** (10 days crashed, +EGP 89,000 cost, net **+EGP 11,000**); the 55-day minimum nets **−EGP 11,000**. The Lecture 4 classroom exercise is the multiple-critical-path acceptance dataset (PM-07): both paths critical at 18 days, activity f crashed once for both, maximum profit $1,300 at 17 days.
- **Crashing workbook completeness (audit §7).** The Crashing sheet now carries a traceable 17-step A–K simulation (duration, critical path, extra cost, benefit, net benefit per step) plus the Lecture 4 exercise, instead of a slope list and a hardcoded minimum-duration label.

## 5. Workbook v1.1

- 14 sheets (was 9): Cover, Inputs, Investment, Monthly Model, Projections, Scenarios, Location, Location-L6, CPM-PERT, PERT-L3, Nonlinear, Crashing, Mapping, Checks.
- New sheets: **Location-L6** (classroom site selection + crossover + taxi, as-written vs corrected), **PERT-L3** (both classroom PERT examples), **Nonlinear** (coefficient inputs, analytic marginal cost, acceptance test), **Crashing** (Lecture 4 exercise + 17-step A–K simulation with economic columns), **Investment** (Tables A and B).
- CPM-PERT now also embeds the Lecture 1 bank-branch table (corrected: c→g and f→g edges; slacks b 6, c 6, e 2, f 2) and the Lecture 2 exercise table.
- Checks sheet expanded to **82 checks, all PASS** on LibreOffice recalculation (was 11 PASS checks in v1.0). Two checks (PM-33/PM-34) were added during v1.1 verification after the Lecture 1 backward-pass correction (see Validation Report §5, discrepancy D6).

## 6. Market research traceability (audit §9)

- §15.1 now gives, for every source [S1]–[S8]: a **direct URL** (verified by search on 5 Dec 2026), publication date, access date (5 December 2026), a definition of what each market-size estimate counts, its limitations, and a **confidence** rating (High / Medium-High / Medium / Low-Medium).
- §2.2 adds definitions and confidence for the four market-size estimates.
- The **220 paid enrolments/month Year-1 figure remains an assumption** until the G-4 demand experiment validates it. The feasibility recommendation is **not** upgraded: it stays **conditionally feasible** with five validation gates.

## 7. Design and documentation (audit §10)

- Visual identity, design system and the 11 v1.0 mockups preserved. Three new mockups added in the same design system: **Mockup 12 — Nonlinear Cost Analysis**, **Mockup 13 — Location & Transport**, **Mockup 14 — Economic Time Crashing**. Mockups 1, 3, 4, 5, 9 and 11 revised for the v1.1 figures and the new economics panel; the other mockups are unchanged.
- New charts (same style, navy/teal): nonlinear cost curves, location crossover, crashing economics; sensitivity and scenario charts regenerated with v1.1 values; break-even chart regenerated with the corrected "paid enrolments" annotation.
- New sections: §4.8 (nonlinear), §4.9 (crossover & taxi), §4.10 (economic crashing); §3.5 (discrepancies); §10.4 (nonlinear test cases); assumptions A-11/A-12/A-13; open decisions OD-09/OD-10. Figure numbering updated (Figures 6–8 new; journey diagram and mockups renumbered 9–23).
- Test register (§10) expanded to cover every documented acceptance case: FIN-01–14, PM-01–08/16–34, LOC-01–06, NL-01–03. PM-04 corrected: the A–K second path never becomes critical (it stays 2 days behind); the multi-path rule is exercised by the Lecture 4 dataset.
- Document length: **74 pages** (was 58). Contents page numbers and all footers re-checked against the rendered pagination.

## 8. What did not change

- Recommendation: **conditionally feasible**, five validation gates G-1–G-5.
- Base financials that the corrections do not touch: price EGP 1,200, fixed cost EGP 96,000/month, Base Year-1 profit EGP 1,329,600, 3-year profit EGP 7,959,360, break-even 103 paid enrolments/month, break-even revenue EGP 122,553/month.
- Build schedule: 72 working days deterministic, critical path A–B–D–E–G–I–J–K, PERT expected 73.50 days (σ 2.72), P(≤75 days) 70.9%, minimum crashed duration 55 days at +EGP 181,000.
- Business location comparison: Site A (New Cairo) EGP 859,680 vs Site B (6th of October City) EGP 736,320 over 12 months; Site B cheaper by EGP 123,360.

---

## Files in this release

| File | Description |
|---|---|
| `Smart-Academy-Blueprint-v1.1.pdf` | 74-page blueprint (this release) |
| `Smart-Academy-Financial-Model-v1.1.xlsx` | Live-formula workbook, 14 sheets, 82 checks PASS |
| `Smart-Academy-v1.1-Change-Log.md` | This file |
| `Smart-Academy-v1.1-Validation-Report.md` | Final mathematical validation report |
| `Smart-Academy-Academic-Mapping-v1.1.md` | Updated academic mapping matrix |
| `Smart-Academy-Blueprint-v1.1-Source.zip` | Editable HTML source + chart assets + verification scripts |
| `.src/v11/` | v1.1 working source (template, built HTML, charts, scripts, lecture renders) |
