# Redesign Audit — Visual & Technical Audit for the UI Redesign

**Scope:** Smart Academy Feasibility Study Platform, branch `feature/complete-ui-redesign-bilingual`,
audited at commit `eb4dc13` ("fix(pages): add .nojekyll so GitHub Pages serves _next assets").
**Date:** 2026-12-06. **Auditor:** AUDIT workstream (read-only; no source was modified).
**Method:** read all 14 route pages (`app/*/page.tsx`), `components/ui.tsx`, `components/shell.tsx`,
`components/charts.tsx`, `components/scheduling-charts.tsx`, `app/globals.css`, `app/layout.tsx`,
`lib/store.tsx`, `lib/types.ts`, `lib/data/baseline.ts` (plus `lib/report.ts`, `lib/data/classroom.ts`
for the string inventory); production build from a pristine `git archive eb4dc13` copy
(17 routes, build exit 0); all 14 routes rendered at 1440×900 in headless Chromium with
**zero console errors**; full-page screenshots in `/tmp/audit-shots/` (`overview.png`,
`market.png`, `technical.png`, `financial.png`, `scenarios.png`, `location.png`,
`nonlinear.png`, `scheduling.png`, `gantt.png`, `network.png`, `pert.png`, `crashing.png`,
`risk.png`, `report.png`, plus `*-mobile.png` at 390px for overview/risk/financial).

**Important — concurrent work during this audit.** Sibling redesign workstreams were editing
the same working tree while this audit ran. A first screenshot pass against the live tree
500'd on 10 of 14 routes because a half-written `lib/i18n/index.ts` (JSX in a `.ts` file)
was mid-edit; that pass was discarded. All evidence below comes from the pristine `eb4dc13`
copy, so it describes the audited commit exactly. By the time this report was written the
siblings had already landed 4 commits on top of `eb4dc13` (`4362dff` i18n infrastructure,
`dd75da0` Quiet Precision tokens + fonts, `d394607` restyled shell/primitives, `9c96ffc`
gitignore). Those commits partially address findings marked **[PARTIALLY ADDRESSED]** below;
this audit is still the correct baseline record of what was wrong at `eb4dc13`.

**Verdict in one paragraph.** The product is mathematically sound and the information
architecture is honest, but the interface is a textbook example of the generic
admin-dashboard look the user rejected: 73 identical KPI cards, 54 identical white
`rounded-lg border` cards, one typeface in one weight range, one accent colour doing all
the work, and every screen built from the same four primitives in the same order
(eyebrow → title → description → KPI wall → cards). Nothing on any screen is specific to
Smart Academy, to Egypt, or to a feasibility study — swap the numbers and it could be any
SaaS dashboard. The redesign needs to change hierarchy and composition, not just tokens:
the KPI wall, the card grid, the table treatment, the chart treatment and the DRAFT
repetition are structural, and several defects (Risk overflow, invisible chart bars,
lossy scenario field, no scenario delete, unlocalisable native dialogs) cannot be fixed
by styling alone.

## 1. Executive summary

### 1.1 What the product gets right (do not break these)

- **Traceability is the product's identity.** Every important output shows formula →
  substitution → result (`FormulaTrace`, `components/ui.tsx:214`), and the
  evidence/assumption distinction (`EvidenceBadge`, `components/ui.tsx:97`) is visible on
  most screens. Any redesign that hides the working loses the product's reason to exist.
- **One engine, one store.** All screens read `lib/store.tsx` + `lib/engines/*`; no screen
  computes its own numbers (except the Market demand model, which is local state by design).
  The visual redesign must not fork this.
- **Workbook parity is real.** Spot values in the screenshots match the v1.1 figures
  (I₀ EGP 825,000; payback 7.45 mo; break-even 103/mo; ROI 864.8%; CPM 72 days; PERT
  73.50 d, σ 2.72, P(≤75 d) = 70.9%).
- **Zero console errors** on all 14 routes in the production build.

### 1.2 The ten findings that matter most

1. **The KPI wall is the whole visual system.** 73 `<Kpi>` instances; Overview 12,
   Financial 12, PERT 12 (the same 4 metrics × 3 panels), Location 10, Crashing 8+4.
   Every KPI is the same white box with a 4px coloured left border
   (`components/ui.tsx:54-68`). There is no primary metric anywhere — the verdict
   ("Conditionally feasible") is visually quieter than "Monthly fixed cost".
2. **One card, fifty-four times.** 54 `<Card>` instances, all `rounded-lg border
   border-line bg-white` with a 15px semibold title and 13px grey subtitle
   (`components/ui.tsx:13-36`). Sections are indistinguishable; the eye cannot tell a
   verdict from a footnote.
3. **DRAFT is shouted five times on one screen.** Overview shows DRAFT in the header
   pill, the PageHeader actions, a full-width callout, the sidebar footer, and the
   footer disclaimer (15 `DRAFT` string occurrences across `app/` + `components/`).
   Report shows it four times in the first viewport plus a diagonal watermark that
   renders as a clipped, overlapping artefact across the KPI row
   (`report-top.png`, `app/report/page.tsx:187`).
4. **Risk overflows at desktop width.** At 1440px the Risk register table overflows the
   viewport (`hOverflow: true`, measured scrollWidth > clientWidth); at 390px the page
   is 1,043px wide. The P/I/category `<select>`s render as blank chevron boxes — the
   selected values are not visible (`risk.png`).
5. **The Overview cash-flow chart is empty.** Monthly profit bars (~EGP 110k) are plotted
   on the cumulative-cash axis (to EGP 7.5m), so the bars are ~1.5% of the chart height
   and invisible; the chart is mostly blank grid (`components/charts.tsx:27-76`,
   `overview.png`).
6. **Charts have no visual identity.** All six Recharts charts share dashed `#d5dee6`
   grids, 12px grey ticks, bottom legends and the same two colours (navy/teal). The
   Location crossover chart marks nothing at the 101.19 trips/month crossover it exists
   to show, and its Y axis has no unit (`app/location/page.tsx:213-233`).
7. **Gantt and Network are postage stamps.** Both pages are exactly one viewport tall
   (scrollH 900) with ~300px of dead grey space below the card. Network nodes are
   148×58px with 10–13px text (`components/scheduling-charts.tsx:229-232`); non-critical
   Gantt bars are pale `#E8EEF2` and read as empty boxes
   (`components/scheduling-charts.tsx:198-206`).
8. **Tables right-align prose.** `DataTable` right-aligns every column except the first
   (`components/ui.tsx:254,264`), so descriptive text (Market "Market defined as",
   competitor segments) is right-aligned and ragged; EGP values wrap mid-number
   ("EGP 109,000" over two lines, `financial.png`).
9. **Bilingual is a full rebuild, not a translation pass.** ~640 user-visible strings in
   `app/` + `components/` and ~630 more in `lib/` (baseline, classroom data, report
   snapshot, engine messages); `layout.tsx:17` hardcodes `lang="en" dir="ltr"`;
   Inter is loaded latin-only (`layout.tsx:7`); the sidebar is `fixed left-0` with a
   `lg:pl-64` offset (`shell.tsx:76,176`); KPI accent is a physical `border-l-4`;
   Gantt/Network SVGs and all Recharts axes are hardcoded LTR. See §5.
10. **Styling cannot fix the UX defects.** No way to delete a duplicated scenario
    (`app/scenarios/page.tsx` has Duplicate but no delete — copies accumulate and the
    comparison table grows columns without bound); "Admin + other / mo" merges two
    model fields into one input that silently keeps `otherFixed` unchanged
    (`scenarios/page.tsx:131-140`); destructive actions use native `window.confirm`
    (`shell.tsx:66`, `risk/page.tsx:87`); Technical writes to the shared store on every
    keystroke (`technical/page.tsx:145-158`); no undo anywhere.

### 1.3 Scale of the audit (measured)

| Metric | Count | Where |
|---|---|---|
| `<Kpi>` instances | 73 | all pages except Gantt/Network/Scheduling/Scenarios/Technical |
| `<Card>` instances | 54 | all 14 pages |
| `<Callout>` instances | 45 | all pages |
| `<DataTable>` instances | 30 | all pages except Gantt/Network |
| `<FormulaTrace>` instances | 16 | Financial 9, PERT 2, Report 3, Nonlinear 1 |
| `<NumberInput>` instances | 80 | Financial, Location, Nonlinear, PERT, Scheduling, Crashing |
| `<Badge>` / `<EvidenceBadge>` | 29 / 9 | all pages |
| `text-[13px]` / `text-[12px]` / `text-[14px]` | 69 / 40 / 28 | `app/` + `components/` |
| Page heights at 1440px (px) | Overview 2,057 · Market 3,702 · Technical 3,447 · Financial 3,442 · Scenarios 2,335 · Location 3,792 · Nonlinear 2,133 · Scheduling 2,798 · Gantt 900 · Network 900 · PERT 2,481 · Crashing 3,069 · Risk 1,238 · Report 10,703 | screenshots |
| Desktop horizontal overflow | Risk only | `risk.png`, §2.13 |
| Mobile page width at 390px | Risk 1,043px · Financial 469px · Overview 390px (OK) | `*-mobile.png` |

## 2. Per-screen findings

### 2.1 Overview (`app/overview/page.tsx`, 343 lines) — `overview.png`

- **12-KPI wall in a 4×3 grid** (lines 139-176) is the first thing on the page; the
  verdict is buried in a gold callout below it. The 12 cards differ only in their 4px
  left-border colour (navy ×7, teal ×3, gold ×1, green ×1). "Monthly fixed cost" and
  "Operating profit / mo" have identical visual weight.
- **DRAFT ×5** on one screen (header pill, PageHeader badges, callout, sidebar pill,
  footer). The callout repeats the "Feasibility status" card's content almost verbatim
  (lines 110-121 vs 196-235): same recommendation, same break-even, same payback.
- **Cash-flow chart is broken as a visual** (`components/charts.tsx:27-76`): 36 tiny teal
  bars along the bottom, one navy line dominating; Y axis −2.5m to 7.5m; the X "Month"
  label sits `insideBottomRight` and collides with the legend. The chart answers no
  question at a glance — payback (the point) is not marked.
- **"Feasibility status" card** (lines 196-235) is a checklist of 5 gates with `!`/`✓`
  circles — the `!` in a gold circle reads as an error, not "pending". The three
  buttons at its foot duplicate the sidebar nav.
- **Top risks** (lines 253-276): risk titles wrap to 2 lines, mitigations truncate
  mid-sentence ("contingency in I₀" cut off); the score badge ("20 · High") wraps to
  two lines inside its pill.
- **Evidence vs assumptions** (lines 278-318): three inline badge+text rows, then a
  3-year table — the section's real content (the table) is visually subordinate to the
  badge row. Table caption and the "Monthly profit check" line below it say the same
  thing twice.
- **Keep:** the 3-year summary table; the gate checklist concept; the live-recompute
  promise in the description.

### 2.2 Market (`app/market/page.tsx`, 265 lines) — `market.png`

- **5-KPI row** (lines 96-102): labels wrap to 2–3 lines in the narrow columns
  ("ACTIVE MOBILE INTERNET USERS" over 3 lines); the values (28.9m, 74.6%…) are the
  only screen where KPIs are genuinely the content, and they still use the generic card.
- **Market-size table** (lines 124-133): `DataTable` right-aligns "Market defined as",
  "Size" and "Forecast", so the descriptive column is ragged-right; values wrap
  ("USD 385.2m (2025)" over 2 lines). The range badge "USD 309m – 1,182m" wraps to two
  lines inside the card-header action.
- **Competitor table is a wall of identical grey text**: 10 rows × "Not verified — not
  shown" in the third column (lines 149-158). The honesty is correct; the presentation
  is a defect — one note replaces the column.
- **SWOT** (lines 166-185): four pastel boxes, one bullet each, ~60% empty space per
  box. Strengths/Weaknesses/Opportunities/Threats are indistinguishable except for
  border tint; the quadrant labels are uppercase 13px, same size as the body.
- **Demand model** (lines 136-168): the three inputs are fine, but the worked steps sit
  in a grey box whose "Step 3" line wraps mid-formula ("22,000.0 × 1.0% = 220.0" breaks
  across lines). The `EvidenceBadge` inside "Step 1" wraps oddly.
- **Source register** (lines 237-264): 8 entries, each a 4-line stack (badge + link +
  confidence pill + publisher + facts). S1–S8 are visually identical; there is no
  hierarchy between High/Medium/Low-Medium confidence. "Confidence: Medium-High" is a
  value that exists nowhere else (S4).
- **Pricing card** (lines 195-222): fine, but the break-even table's "147.92 → 148"
  notation is unexplained in the UI (continuous vs threshold is defined only in the
  Financial page).

### 2.3 Technical (`app/technical/page.tsx`, 307 lines) — `technical-top.png`

- **Checklist rows** (lines 170-183): 8 rows, each a title + 1–2 line detail + a pill.
  "Not required in MVP" pills wrap to **three lines** inside the pill
  ("Not / required in / MVP") — the pill is too narrow for its own label.
- **Hosting table** (lines 186-201): "Cost" column wraps ("EGP 12,000 / mo" over 2
  lines); the "Where it lives in the model" header wraps to 3 lines; row heights are
  uneven for no reason.
- **Personnel card** (lines 204-272): the three role inputs are bare numbers (22000,
  16000, 16000) with no thousands separators and no currency affordance; the grey
  reconciliation box restates the same total twice in one paragraph
  ("Personnel total: EGP 54,000 / month = Fixed staff salaries … EGP 54,000 / month").
  The "In sync" badge is the only state indicator for a cross-page link — if it ever
  reads "Out of sync", the fix (Re-sync button) appears only inside a warning callout.
- **Workflows** (lines 274-306): 5 workflows × 5–6 steps = 26 identical grey rows, each
  a navy number circle + bold step + one dense line ("Owner: … · Failure point: …").
  The list is 3,447px of undifferentiated repetition; steps cannot be scanned, only
  read. The workflow description ("Brief → Record → Review → Publish → QA") duplicates
  the step titles.
- **No visual distinction** between "what exists" (checklist), "what it costs"
  (hosting table), "who runs it" (personnel) and "how it runs" (workflows) — four
  different kinds of content in the same card chrome.

### 2.4 Financial (`app/financial/page.tsx`, 441 lines) — `financial.png`

- **12-KPI wall again** (lines 256-270), including the confusing pair "Net ROI
  864.8%" / "Gross ratio 964.8%" side by side with near-identical values; the Gross
  ratio's sub ("3-yr profit ÷ I₀ — NOT net ROI") is a warning disguised as a caption.
- **Assumption cards are uneven**: the left card (price & volume, 8 fields + pattern
  select) is much taller than the right (fixed costs, 6 fields); the right card ends
  with ~200px of empty white space below the F/v formula box. The "Enrolment pattern"
  select truncates its own value ("Yearly averag…") with the chevron overlapping the
  text; "Initial business investment I₀ (EGP)" label wraps to 2 lines.
- **9 stacked FormulaTrace boxes** (lines 287-358): identical grey boxes, identical
  rhythm (bold formula / substitution / teal result). The most important derivation on
  the page is visually indistinguishable from the least important. The boxes also
  duplicate the KPI values directly above them.
- **Monthly model table** (lines 360-382): EGP values wrap mid-number in the narrow
  right-aligned columns ("EGP / 109,000" over two lines); the x=0 row shows "—" for
  unit cost with no visual distinction from a real value.
- **Sensitivity section** (lines 415-440): the table's cells wrap badly ("EGP 1,022,304
  (EGP −307,296)" over 3 lines); the caption above the table is a 4-line run-on
  sentence repeating all five deltas that the table and chart already show; the chart
  title ("Effect of a +10% move…") duplicates the card title.
- **Investment separation** (lines 384-413): two cards, A and B, with near-identical
  tables; the warning callout in B repeats the subtitle ("SEPARATE — excluded from
  every business ROI and payback figure") for the third time.
- **Stale-state UX**: when an edit is invalid the outputs keep showing last-valid
  values with only a small header badge ("Invalid edits — showing last valid
  assumptions"); there is no indication on the affected KPI which value is stale.
  **Keep:** the draft/validate-then-commit pattern itself; the F/v formula box.

### 2.5 Scenarios (`app/scenarios/page.tsx`, 306 lines) — `scenarios.png`

- **Three identical 12-field cards** (lines 42-196, ×3): 36 indistinguishable number
  inputs. The only differences between cards are the values and one "Active" pill.
  Comparing scenarios requires reading 36 boxes; the comparison table below does the
  job the cards should do.
- **"Admin + other / mo" is a lossy field** (lines 131-140): it displays
  `admin + otherFixed` but on edit writes only `admin` (`otherFixed` is silently kept).
  A user editing "10000" to "12000" changes admin from 6000 to 8000 with no indication
  that otherFixed (4000) is untouched. This is a data-integrity defect, not a style issue.
- **No delete for scenarios.** `duplicate()` (lines 203-215) appends unboundedly; there
  is no delete action anywhere on the page. Duplicated scenarios accumulate in the
  comparison table (one column each) and in the sidebar switcher. Reset exists only for
  baseline ids.
- **Summary grey box** (lines 153-168): four lines of run-on text ("Variable cost: …
  · Fixed cost: … / Year-1 operating profit: … · 3-year: … / Break-even: …") that wraps
  mid-number ("3- / year: EGP 7,959,360").
- **Comparison table** (lines 233-258): 15 rows, correct, but the active column is marked
  only by a "★" suffix in the header — no column highlight, no bolding.
- **Chart** (lines 260-279): Year-1 bars are dwarfed by 3-year bars (Conservative Y1 is
  nearly invisible against the 16m axis); the two series answer different questions
  and should not share an axis. The "Reading the comparison" callout restates the
  payback figures already in the table above it.

### 2.6 Location (`app/location/page.tsx`, 402 lines) — `location.png`

- **Three analyses stacked with no navigation** (A business, B classroom, C taxi):
  3,792px, one continuous scroll. The page header says "Three separate analyses" but
  nothing in the layout separates them except card titles.
- **Site cards repeat 8 identical inputs ×2** (lines 152-207), then the classroom cards
  repeat 8 more ×2 (lines 243-300), then the taxi card has 11 more. 43 number inputs
  on one page, all identical. The "Cheapest" badge is the only differentiator.
- **Crossover chart** (lines 213-233): the two lines (navy vs teal) are nearly parallel
  and nearly identical; the crossover at 101.19 trips/month — the finding the chart
  exists to show (E-06) — has **no marker, no dot, no vertical line, no annotation**.
  The Y axis has no unit (bare numbers to 1,400,000). The legend sits below the X-axis
  label. Same defects in the classroom chart (lines 306-328).
- **Crossover callout** (lines 187-205) is a 6-line paragraph that has to explain that
  two apparently contradictory statements are both true — the chart should carry this,
  the paragraph should not have to.
- **Taxi section** (lines 318-396): the "Board as written vs Corrected" table is the
  clearest table on the page; the 4 KPI cards above it repeat two of its numbers.
  The KPI "Cost / km (board rate)" label embeds "(board rate)" while its sub embeds the
  component rate — label and sub disagree about which number is shown.
- **"Load Lecture 6 example"** (line 267) overwrites the user's classroom-site edits
  with no confirmation. Same pattern on Nonlinear ("Load Lecture 5 example").
- **Delete flow**: two-step inline confirm ("Delete site" → "Confirm delete") is good;
  it is the only delete on the page that works this way (Risk uses `window.confirm`).

### 2.7 Nonlinear (`app/nonlinear/page.tsx`, 290 lines) — `nonlinear-top.png`

- **Formula rendered as plain text** (lines 108-111): "C(x) = 100 + 5x − 10x² + 1x³" is a
  centred 16px line in a grey box with manually assembled "+" / "−" signs
  (`fmtSigned`). It looks like a string, not mathematics; superscripts are Unicode
  `x²`/`x³`, subscripts are absent, and there is no MathML/KaTeX.
- **Answers card** (lines 124-174): 6 KPIs, two of which ("Minimum AVC" and "Minimum
  acceptable price") show the **same value** with different labels. The "Loss at price
  5, x = 2" label embeds the current inputs, so the label itself changes as you type.
- **Capacity checkbox** (lines 144-152): vertically aligned with a `pt-6` hack on the
  label; the capacity input appears/disappears below it, shifting the layout.
- **Derivation** (lines 177-224): a wall of 13px paragraphs restating the same algebra
  three times (prose, per-stationary-point lines, FormulaTrace). The E-02 note is the
  most important sentence on the page and is buried inside a FormulaTrace `note`.
- **Charts** (lines 227-276): two 288px line charts; the gold profit line (`#C9A227`)
  on white is low-contrast; the MC/AVC/ATC chart has three lines with no markers and
  a legend that duplicates the axis story; neither chart marks x* (the optimum) or
  min-AVC — the two answers the page exists to give.
- **Values table** (lines 279-290): 8 columns, correct, but π(x) values are signed with
  a Unicode minus and the table has no row highlight at x* = 3.

### 2.8 Scheduling (`app/scheduling/page.tsx`, 315 lines) — `scheduling-top.png`

- **Empty editor card wastes ~600px.** With no draft open, the right-hand "New
  activity" card contains 3 lines of instructional text in a card as tall as the
  11-row activity list. The most prominent element on the page is empty space.
- **22 identical buttons**: every activity row has Edit + Delete (11 × 2), plus the
  two-step delete confirm inline. Rows show "5 d · after — · ES 0 · EF 5 · slack 0" —
  the same data the CPM table below repeats.
- **CPM table repeats its own caption**: the card subtitle and the table caption state
  the forward/backward-pass definitions nearly verbatim (lines 274-275 vs
  `scheduling-charts.tsx:78`).
- **Classroom panels** (lines 281-314): two full 9-column CPM tables stacked below the
  build table — three near-identical tables on one page, differing only in unit
  (days vs weeks) and values. The "Expected:" paragraphs below each are 12px grey
  run-ons.
- **Predecessor picker** (lines 210-234): letter chips are the best interaction on the
  page; they are also the only place where selection state uses a filled teal style.
  **Keep:** the chip picker; the two-step delete.

### 2.9 Gantt (`app/gantt/page.tsx`, 89 lines) — `gantt.png`

- **A one-card page with 300px of dead space.** scrollH is 900px (exactly one viewport);
  the card ends ~700px and the footer floats at the bottom. The chart itself is
  ~420px tall for 11 rows and could be larger.
- **Non-critical bars read as empty.** Critical bars are solid teal; non-critical bars
  are fill `#E8EEF2` with a navy stroke and a white dashed slack extension
  (`scheduling-charts.tsx:198-214`) — C, F and H look like unfilled outlines, and the
  slack extension is nearly invisible against the white background.
- **Dependency connectors** are thin grey elbows with tiny arrowheads; several overlap
  row labels (the C→E connector crosses the "C — Model validation" label area).
- **View switcher** ("A–K build" / "Lecture 1 — bank") is two buttons in the PageHeader
  actions; the Lecture 1 note below the header is a 13px paragraph that is easy to
  miss, and switching views resets the selection silently.
- **Selected-activity card** appears below the chart only after a click; there is no
  affordance that rows are clickable except the caption text.

### 2.10 Network (`app/network/page.tsx`, 88 lines) — `network.png`

- **Postage-stamp diagram.** The SVG is ~200px tall in a 900px viewport; nodes are
  148×58px (`scheduling-charts.tsx:229-232`) with three lines of 10–13px text that is
  cramped at full-page scale ("A · 5 days / Discovery / ES 0 · EF 5 · sl 0"). The
  diagram answers the critical-path question worse than the one-line pill below it
  ("Critical path: A – B – D – E – G – I – J – K").
- **Layering wastes vertical space**: the diagram is one row tall for the build (all
  activities in a single chain with two branches), yet the SVG reserves height for the
  widest layer; `minWidth: 720` (`scheduling-charts.tsx:316`) forces horizontal scroll
  below that width.
- **No interactivity**: unlike Gantt, nodes are not clickable and there is no selected
  state; the three view buttons are the only controls.
- **Edge routing**: the C→E and D→F curves cross; critical vs non-critical edges differ
  only by 1px stroke width and teal vs grey — at a glance the diagram is a row of
  identical teal boxes.

### 2.11 PERT (`app/pert/page.tsx`, 237 lines) — `pert-top.png`

- **12 KPIs**: the same 4 metrics (expected duration, path variance, σ, P(≤target))
  appear in the build card and again inside each of the two classroom `PertPanel`s
  (lines 38-44) — the page shows the same four numbers three times with different values.
- **Editable table** (lines 139-178): 11 rows × 3 number inputs = 33 bare inputs; the
  To/Tm/Tp columns are 96px wide with no units; invalid rows get a pink background
  (`bg-accent-100/60`) with no inline message on the row itself.
- **Z/FormulaTrace duplicated**: the build card's FormulaTrace (lines 186-192) and each
  classroom panel's (lines 79-84) are the same component with the same formula; the
  build note ("The workbook expects 73.50 days…") is a 4-line run-on.
- **Target input** (lines 180-184) is a lone `max-w-xs` field under the KPIs with no
  visual connection to the probability it drives; changing it recomputes silently.
- **Classroom discrepancy notes** (lines 218-231) are 12px grey paragraphs below each
  panel — the D1/D2 corrections are content the user must not miss, set in the
  smallest, lowest-contrast type on the page.

### 2.12 Crashing (`app/crashing/page.tsx`, 255 lines) — `crashing.png`

- **8 KPIs + 4 classroom KPIs**: "Baseline / Technical minimum / Economic optimum /
  Net benefit at minimum" plus a second set for Lecture 4 ("Baseline / Classroom /
  economic stop / Technical minimum / Stop rule"). Two cards both claim to show "the
  minimum" with different values — the E-01 distinction is explained only in a callout
  paragraph.
- **Chart shows one line**: cumulative net benefit vs step (`lines 130-148`); step cost
  and benefit — the two series that explain the shape — are not plotted.
- **"Step through the simulation"** (lines 156-176): a NumberInput whose blank state
  means "show all", whose value means "show first N", with two buttons ("Show all
  steps", "Jump to economic optimum") that do overlapping jobs. The hint text is
  longer than the label.
- **Steps table** (lines 178-192): 8 columns, correct, but "Crashed" shows "B + E"
  with no indication of what a joint crash means; money values use a hand-rolled
  `money()` with Unicode minus (lines 17-20) instead of the shared formatter.
- **Workbook reference paragraph** (lines 193-196) is a dense 12px line of numbers
  (5-day crash EGP 44,000 → 67 d; 10-day EGP 89,000 → 62 d; minimum 55 d at EGP
  181,000) that duplicates the table above it.

### 2.13 Risk (`app/risk/page.tsx`, 427 lines) — `risk.png`, `risk-mobile.png`

- **Horizontal overflow at desktop width** (measured: `documentElement.scrollWidth >
  clientWidth` at 1440px). The register card extends past the viewport's right edge;
  the "Delete" column is half-clipped. At 390px the page is **1,043px wide** — the
  worst mobile behaviour in the product. Cause: the register table's
  `min-w-[640px]` (line 286) inside a `lg:grid-cols-[340px_1fr]` layout (line 171)
  that never gives the table a proper scroll container at desktop width.
- **P/I/Category selects render blank.** In `risk.png` the P, I and Cat. cells show
  only a chevron — the selected values (5, 4, Market…) are not visible. The selects
  are 64px wide with no visible value.
- **Inline editing truncates everything**: titles ("Enrolment below 150,"), owners
  ("Academic…"), mitigations ("Pre-launch waitlist + pai…"), triggers ("Monthly
  enrolmen…") are all cut off in single-line text inputs. The register is unusable
  for reading; it is only usable for editing one cell at a time.
- **Risk IDs wrap** ("R- / 01" over two lines) because the ID column is too narrow.
- **Matrix** (lines 175-228): the 5×5 grid is squeezed into a 340px card; cells show a
  count and a tiny product number; empty cells show "·". The matrix is the page's
  best idea and its least legible element — the band colours (green/gold/red pastels)
  are the only encoding, with no labels on the cells themselves.
- **"Report-readiness gate" card** (lines 138-163): the title and subtitle describe the
  blocking condition ("cannot be declared ready while…"), while the content is a
  success callout ("Gate passed"). Title and content contradict each other at a glance.
- **4-KPI row** (lines 130-135) is the only KPI row where the cards are genuinely
  summary statistics — and they still use the generic card.
- **Add-risk form** (lines 339-424) is good (auto-id, validation) but appears below
  the fold with no scroll-into-view; the "Add risk" button toggles it open at the
  bottom of a 1,238px page.

### 2.14 Report (`app/report/page.tsx`, 738 lines) — `report.png`, `report-top.png`

- **10,703px tall, 14 sections, no table of contents, no in-page navigation.** The
  longest page by 3×. A reader cannot jump to §5 Financial model or Appendix A; the
  browser scrollbar is the only navigation.
- **DRAFT ×4 in the first viewport** (header badge, gate-card callout, red DRAFT box,
  diagonal watermark) plus the watermark itself, which renders as a clipped,
  low-opacity diagonal string overlapping the KPI row — it looks like a rendering bug,
  not a watermark (`app/report/page.tsx:183-192`, `mt-[420px] -rotate-[24deg]
  text-[44px] opacity-[0.07]`).
- **Gate controls** (lines 145-181): 5 identical boxes in a 2-column grid, leaving
  G-5 orphaned alone on its own row. The selects are the only controls on the page
  that change the document — they sit above the document with no visual separation
  from it.
- **Cover section** (lines 208-267): a navy header block, then the same 4-KPI row as
  Overview (I₀ / break-even / payback / Y1 profit) — the third appearance of these
  four numbers in the product's first three screens.
- **Sections repeat each other**: §1 Executive summary's table restates the cover
  paragraph; §5 Financial model restates the Financial page; §6 Scenario comparison
  restates the Scenarios page; §8 Schedule restates Scheduling/PERT/Crashing. The
  report is a concatenation, not a synthesis.
- **Year 2/3 revenue shown as "—"** (lines 392-394) while Year 2/3 profit is shown —
  the yearly table is visibly incomplete; the caption explains it is "aggregated from
  the 36-month cash flow" but the cells say otherwise.
- **Print is the only export** (`window.print()`, line 130) with a print stylesheet
  (`globals.css:47-68`); there is no PDF preview, no page-count feedback, and the
  on-screen report (10,703px) bears no resemblance to the printed A4 pages.
- **Appendix tables** (§A assumptions, §B sources) are the densest tables in the
  product — 6 and 5 columns of 12–13px text with no row banding beyond a 1px border.
- **Keep:** the frozen-snapshot concept; the gate-controlled watermark idea; the
  appendix registers.

## 3. Cross-cutting patterns

### 3.1 Generic / AI-looking

- **One visual language for everything.** White cards, 1px `#d5dee6` borders, 8px radii,
  `shadow-[0_1px_2px_rgba(15,42,68,0.06)]`, 15px semibold titles, 13px `#5b6b7a`
  subtitles, teal/navy/gold pastel pills. No texture, no imagery, no illustration, no
  Egyptian or educational reference anywhere. The only "brand" is a graduation-cap icon
  in a teal rounded square (`shell.tsx:79-81`).
- **The eyebrow pattern.** Every page opens with an 11px uppercase letterspaced teal
  eyebrow ("MODULE 1 · EXECUTIVE OVERVIEW"), a 26px bold navy H1, and a 14px grey
  description (`components/ui.tsx:41-52`). Fourteen pages, fourteen identical headers.
  The eyebrow numbering is also wrong as an identity system: Crashing, Risk and Report
  are all "Module 9"; Nonlinear is "Module 10" but sits in the "Location & Cost"
  sidebar group; Scheduling, Gantt and Network are all "Module 7".
- **Pill inflation.** 29 `<Badge>` + 9 `<EvidenceBadge>` + countless inline pill spans:
  "Active scenario: Base", "DRAFT — assumptions unvalidated", "Verified evidence",
  "Illustrative assumption", "In sync", "Cheapest", "Conditional", "Critical". Pills
  are used for status, for metadata, for warnings and for decoration, so none of them
  reads as urgent.
- **Decorative elements inventory.** Zero gradients (good — nothing to remove there),
  but: 4 `rounded-full` uses (gate `!`/`✓` circles, Badge pills), 4 `shadow-*` uses,
  ~40 `rounded-md/lg` instances, pastel tint boxes for every callout
  (`ui.tsx:231-240`), and the teal icon container in the sidebar logo. The "decoration"
  is not ornament — it is the repetition of the same four containers. **[PARTIALLY
  ADDRESSED]** by `dd75da0`/`d394607` (new tokens + restyled shell/primitives) for
  shell and primitives only; page composition is untouched.
- **Typography is one voice.** Inter only, latin subset (`layout.tsx:7`); sizes are
  arbitrary pixel values (13px ×69, 12px ×40, 14px ×28, 11px ×8, 15px ×4, 16px ×2)
  with no type scale; KPI values (22px) are nearly as large as page titles (26px);
  there is no display size, no tabular-figures discipline outside tables, and no
  Arabic font at all.

### 3.2 Hierarchy & density

- **No primary element.** On no screen is the decision (verdict / optimum / cheapest /
  critical path) visually primary. The verdict is a badge; the optimum is a KPI among
  equals; the cheapest site is a pill; the critical path is a grey-green strip.
- **Everything is the same density.** `max-w-6xl` main column (`shell.tsx:213`) with
  `px-5 lg:px-8`, `gap-5` sections, `py-6` — every page has the same rhythm regardless
  of content. Dense pages (Report, Location) and sparse pages (Gantt, Network) get the
  same treatment, so sparse pages feel empty and dense pages feel endless.
- **Wasted space.** Gantt/Network: ~300px dead grey space below the single card.
  Financial right assumption card: ~200px empty. Scheduling editor card: ~600px empty
  when no draft is open. Market SWOT boxes: ~60% empty per box. Location site cards:
  the totals area is 3 lines at the foot of 8 inputs.
- **Repetition as filler.** The same facts appear 3–4 times per flow: DRAFT (×5 on
  Overview), the F/v formulas (Financial card + FormulaTrace + KPI subs), the CPM
  definitions (subtitle + caption + classroom notes), payback (KPI + chart caption +
  callout + report), the crossover explanation (callout + chart + report §7).

### 3.3 Navigation

- **Sidebar** (`shell.tsx:74-174`): fixed, 256px, navy, 6 groups, 14 items. At 1440×900
  only ~7 items are visible without scrolling; Scheduling's last items and the whole
  Assurance group are below the fold. The footer packs the scenario switcher, gate
  count, DRAFT pill and three file buttons into ~300px — the switcher (the most-used
  control in the product) is at the very bottom.
- **Mobile nav** (`shell.tsx:197-210`): a horizontally scrolling strip of 14 text pills
  with no icons, no grouping, no indication of position beyond the active pill. On a
  390px phone it shows ~3 pills at a time.
- **No wayfinding.** No breadcrumbs, no previous/next screen, no progress through the
  study, no "you are here" beyond the teal sidebar item. The module eyebrow numbers
  do not match the sidebar groups, so neither system orients the user.
- **No search, no shortcuts, no recent screens.** With 14 screens and 80 inputs, the
  only navigation is the sidebar list.

### 3.4 Forms

- **80 identical bare inputs.** Every `NumberInput` is the same white box
  (`ui.tsx:160-175`); units live only in labels ("EGP / mo", "km", "LE"); values have
  no thousands separators while typing (825000, not 825,000); there are no sliders,
  steppers or presets for the handful of values users actually tune (price, enrolments,
  benefit/day).
- **Percent handling is invisible.** The fee is entered as "3" and divided by 100 in the
  handler (`financial/page.tsx:200`); nothing in the UI says the field is a percent
  except the label.
- **Selects are broken in narrow columns.** Financial "Yearly averages" truncates;
  Risk P/I/Category selects render as blank chevrons (§2.13).
- **Destructive actions use native dialogs** (`window.confirm` in `shell.tsx:66` for
  reset and `risk/page.tsx:87` for delete) — browser chrome, unstyled, unlocalisable,
  no undo. Other deletes use inline two-step confirms (Location, Scheduling) — three
  different delete patterns in one product.
- **Edits write through immediately** with no save, no dirty indicator and no undo —
  except Financial/Scenarios, which hold a validated draft. Technical writes to the
  store on every keystroke (`technical/page.tsx:145-158`). A typo in a personnel field
  instantly changes the financial model on every screen.
- **Validation is header-only.** Financial shows a small badge when edits are invalid;
  the stale values in the KPIs carry no marker. Risk add-form errors appear in a
  callout at the foot of the form.

### 3.5 Tables

- **30 DataTables, one treatment.** `DataTable` (`ui.tsx:247-272`) right-aligns every
  column except the first, so prose columns are right-aligned (Market) and numbers wrap
  (Financial). There is no numeric-column component, no sticky header, no row
  highlighting for the active scenario / critical row / optimum row, no sorting, no
  zebra striping beyond a hover state.
- **Captions duplicate subtitles.** Several tables restate the card subtitle as a
  caption (Scheduling CPM, Financial monthly model, Scenarios comparison).
- **Long tables have no affordances.** The 15-row Scenarios comparison, the 11-row CPM
  tables and the 8-row Report appendices are plain stacked rows; the important row
  (break-even, critical, optimum) is not emphasised.

### 3.6 Charts & diagrams

- **Recharts defaults throughout.** Six chart sites share dashed grids, 12px `#5b6b7a`
  ticks, bottom legends, `isAnimationActive={false}`, and the navy/teal pair. Nothing
  distinguishes a financial chart from a scheduling chart.
- **Specific chart defects:** Overview bars invisible (§2.1); Location crossover
  unmarked (§2.6); Scenario Y1 bars dwarfed (§2.5); Nonlinear optimum/min-AVC unmarked
  (§2.7); Crashing plots only the net line (§2.12); Sensitivity chart's Y labels
  ("Price +10%") truncate at 132px (`charts.tsx:135`).
- **SVG diagrams are fixed-geometry.** Gantt: fixed 190px label column, 12px/day,
  absolute x-coordinates (`scheduling-charts.tsx:96-104`); Network: fixed 148×58 nodes,
  56/20px gaps, `minWidth: 720` (`scheduling-charts.tsx:229-232,316`). Neither scales
  with its content; both assume LTR flow (§5).
- **Colour is the only encoding everywhere.** Critical = teal, non-critical = pale;
  High/Medium/Low = red/gold/green pastels. No shape, label or pattern reinforces the
  colour, so the encoding fails in greyscale and for colour-blind users.

### 3.7 Print / PDF

- Report print relies on `window.print()` + `@media print` (`globals.css:47-68`):
  `.no-print` hides chrome, `.print-page` breaks after each section. There is no
  preview, no page count, and the on-screen report (10,703px, interactive controls)
  does not resemble the printed document. The DRAFT watermark is positioned with
  `mt-[420px]` and `-rotate-[24deg]` — it lands differently on every screen size and
  overlaps content on screen (§2.14). Print CSS has no RTL handling (§5).

## 4. Hardcoded-string inventory

**Method.** Counted JSX text nodes + `label/title/placeholder/ariaLabel/hint/subtitle/
description/eyebrow/caption` prop strings in `app/` + `components/`, and string literals
in `lib/` files. Template-literal fragments and engine validation messages are included
in the `lib/` counts. Counts are estimates for scoping the translation effort, not exact
word counts. **There is no i18n infrastructure at `eb4dc13`**: no `lib/i18n`, no
dictionary, no locale state in the store, no language switcher.

### 4.1 By file (app + components)

| File | Visible strings | Notes |
|---|---|---|
| `app/report/page.tsx` | ~101 | Longest page; section prose, appendix registers, verdict strings |
| `app/location/page.tsx` | ~109 | 3 analyses; field labels ×43 inputs; callout paragraphs |
| `app/financial/page.tsx` | ~82 | Field labels, 9 FormulaTrace strings, captions |
| `app/risk/page.tsx` | ~59 | Register UI, matrix copy, add-risk form |
| `app/overview/page.tsx` | ~50 | KPI labels/subs, callouts, gate list |
| `app/scheduling/page.tsx` | ~49 | Editor labels, classroom notes |
| `app/nonlinear/page.tsx` | ~49 | Field labels, derivation prose, notes |
| `app/market/page.tsx` | ~46 | Segment/competitor/SWOT content (hardcoded arrays) |
| `app/crashing/page.tsx` | ~37 | Labels, callouts, workbook reference |
| `app/pert/page.tsx` | ~38 | Table headers, notes, discrepancy text |
| `app/scenarios/page.tsx` | ~33 | Card labels, comparison caption |
| `app/technical/page.tsx` | ~22 | Checklist + workflow content (hardcoded arrays) |
| `app/gantt/page.tsx` | ~9 | Smallest page |
| `app/network/page.tsx` | ~6 | Smallest page |
| `components/shell.tsx` | ~18 | Nav labels/groups, sidebar footer, footer disclaimer |
| `components/scheduling-charts.tsx` | ~15 | Captions, callouts, legend text |
| `components/ui.tsx` | ~7 | "Verified evidence" / "Illustrative assumption", button defaults |
| `components/charts.tsx` | ~1 | Tooltip/legend labels are mostly in pages |
| **Subtotal app + components** | **~640** | |

### 4.2 By file (lib — data, report, engines)

| File | String literals | What is hardcoded |
|---|---|---|
| `lib/data/baseline.ts` | 205 | Market sources S1–S8 (titles, publishers, facts), risks R-01–R-08 (titles, mitigations, triggers), gates G-1–G-5, investment breakdown labels/notes, scenario names |
| `lib/data/classroom.ts` | 120 | Lecture sources, activity names/descriptions, expected-value notes |
| `lib/report.ts` | 82 | Assumption register A-01… (assumption text, values, "validated by"), verdict/recommendation strings, section prose |
| `lib/engines/location.ts` | 66 | Validation messages, crossover reasons |
| `lib/engines/nonlinear.ts` | 50 | Optimum notes, validation messages |
| `lib/engines/scheduling.ts` | 49 | `stopRecommendation` sentences, validation messages |
| `lib/engines/finance.ts` | 49 | Validation messages, break-even reasons |
| `lib/engines/risk.ts` | 7 | Validation messages |
| **Subtotal lib** | **~630** | |

**Total: ~1,270 user-visible strings.** The hard part is not the count — it is the
distribution: strings live in JSX, in hardcoded content arrays (`SEGMENTS`,
`COMPETITORS`, `SWOT`, `WORKFLOWS` in pages; `BASELINE_RISKS`, `MARKET_SOURCES` in
`baseline.ts`), in the report snapshot builder, and **inside the engines**
(`stopRecommendation` in `scheduling.ts:705-731` is a full English paragraph generated
by the engine). Engines are read-only for the redesign, so engine strings cannot be
translated in place — they need a message-key mapping at the UI boundary, or the
redesign must accept English-only engine messages in phase 1 and flag it.

### 4.3 Strings that are not strings (localisation traps)

- **Currency/unit literals**: `"EGP "` prefix (`lib/types.ts:148`), `"EGP ${(v/1e6).toFixed(1)}m"`
  (`components/charts.tsx:26-28`), `$` and `LE` helpers (`location/page.tsx:19-20`),
  `"USD 309m – 1,182m"` badge text.
- **Date/number formatting**: `toLocaleString("en-EG")` (`lib/types.ts:148-165`),
  `toLocaleString("en-GB", …)` for report timestamps (`report/page.tsx:41`),
  `toLocaleString("en-EG")` inside engine messages (`scheduling.ts:705-731`).
- **Symbols that must not be translated but must render**: `I₀`, `π`, `σ`, `π″`, `C″`,
  `×`, `÷`, `→`, `−` (Unicode minus, used in 102 lines), `·`, `★`, `✓`, `!`.
- **Native dialogs**: `window.confirm` strings in `shell.tsx:66-70` and
  `risk/page.tsx:87` cannot be localised by the app at all — they must become custom
  dialogs.
- **Metadata**: `<title>` and description in `layout.tsx:10-13` (English only).

## 5. RTL / LTR defect list

**Baseline at `eb4dc13`:** `<html lang="en" dir="ltr">` (`layout.tsx:17`); Inter loaded
with `subsets: ["latin"]` only (`layout.tsx:7`) — Arabic text would fall back to an
unspecified system font with no Arabic metrics; zero logical CSS properties
(`ms-/me-/ps-/pe-/text-start/text-end/border-s-/border-e-`) anywhere in `app/` or
`components/`; 41 physical-property class occurrences. **[PARTIALLY ADDRESSED]** by
`4362dff` (i18n infra, Arabic-first) and `dd75da0` (IBM Plex Sans Arabic via CDN) —
both landed after this audit's baseline; the page-level defects below are still the
worklist for those commits to close.

### 5.1 Must change (breaks in RTL)

| # | Location | Defect | RTL consequence |
|---|---|---|---|
| R1 | `app/layout.tsx:17` | `lang="en" dir="ltr"` hardcoded | Whole document is LTR; no RTL mode exists |
| R2 | `app/layout.tsx:7` | `Inter({ subsets: ["latin"] })` | Arabic glyphs fall back to system font; Latin/Arabic metrics mismatch; `tracking-[0.14em]` on Arabic text is wrong (letter-spacing breaks Arabic joining) |
| R3 | `components/shell.tsx:76` | Sidebar `fixed inset-y-0 left-0 w-64` | Sidebar stays on the left in RTL; must be `right-0` (or logical `inset-inline-start-0`) |
| R4 | `components/shell.tsx:176` | Content `lg:pl-64` | Content offset stays on the left; sidebar would overlap content in RTL |
| R5 | `components/ui.tsx:56-63` | KPI accent `border-l-4` (+ `border-l-navy/teal/…`) | Accent bar stays on the left; must be `border-s-4` / inline-start |
| R6 | `components/ui.tsx:250-264` | `DataTable`: `text-left` header/caption, `text-right` for all non-first columns, `pl-0` first column | In RTL the label column must be right-aligned and numbers left-aligned; first-column padding is on the wrong side |
| R7 | `app/pert/page.tsx:145-170`, `app/report/page.tsx:65-76` | Hand-rolled tables use `text-left` / `text-right` / `pl-0` | Same as R6, in tables `DataTable` does not cover |
| R8 | 14× `list-disc pl-5` (location, nonlinear, scheduling, pert, crashing, risk, report, `scheduling-charts.tsx:32`) | Physical left padding for bullets | Bullets indent from the wrong side; must be `ps-5` |
| R9 | `components/scheduling-charts.tsx:96-150` (Gantt) | Fixed 190px left label column; `x(t) = LABEL_W + t*12`; `textAnchor="end"` for the unit label; arrows point right | Time must flow right→left in RTL; the entire SVG coordinate system must mirror (labels right, bars grow leftwards) |
| R10 | `components/scheduling-charts.tsx:229-316` (Network) | Layers laid left→right (`x = 12 + layer*(NODE_W+H_GAP)`); arrows point right; `minWidth: 720` | Flow direction must reverse; node text (Arabic names) inside fixed 148px boxes will overflow differently |
| R11 | `components/charts.tsx:51` | XAxis label `position: "insideBottomRight"` ("Month") | Label anchors to the physical right; in RTL it should be bottom-left |
| R12 | `components/charts.tsx:27-76,82-110,119-158` + inline Recharts in location/nonlinear/crashing | No `reversed` axes anywhere; YAxis fixed left (`width={92}`, `width={132}`); SensitivityChart is a vertical-layout bar chart with category labels on the left | Recharts does not auto-flip for RTL: X axes, Y axis side, legend order and the sensitivity bar direction all need explicit `reversed` / `orientation="right"` handling |
| R13 | 97 lines containing `→` | Arrows in buttons ("Scheduling Studio →", `overview/page.tsx:243,284`), workflow chains ("Brief → Record → …", `technical/page.tsx:34`), demand model ("Addressable → reachable → converted", `market/page.tsx`), critical paths ("A – B – D – E – G – I – J – K" uses en-dash, but "20 → 19 → 18 → 17 days", `report/page.tsx:562`) | `→` points the wrong way in RTL; must flip to `←` (or use a logical icon) — and the *sequence order* must reverse for RTL readers |
| R14 | `app/report/page.tsx:187` | Watermark `-rotate-[24deg]`, `mt-[420px]` | Rotation direction and absolute positioning are physical; in RTL the watermark should mirror |
| R15 | `lib/types.ts:148` + `components/charts.tsx:26-28` | `formatEGP` = `"EGP " + en-EG grouped number`; chart axis `"EGP 7.5m"` | Arabic needs the currency as a suffix (ج.م.) and a decision on Western vs Eastern Arabic numerals (`ar-EG` gives ٨٢٥٬٠٠٠); every `formatEGP` call site (73 KPIs, 30 tables) inherits the choice |
| R16 | `app/report/page.tsx:41` | `fmtDate` uses `toLocaleString("en-GB", …)` | Report timestamps stay English in the Arabic report; must use the active locale |
| R17 | `app/risk/page.tsx:171,178` | Matrix `lg:grid-cols-[340px_1fr]`, `grid-cols-[28px_repeat(5,1fr)]`; P labels on the left column, I labels on top | In RTL the P axis must move to the right and the I axis must run right→left; the grid template is physical |
| R18 | `components/shell.tsx:197-210` | Mobile nav is a horizontal `overflow-x-auto` strip | Scroll direction and pill order must mirror; currently LTR-only |
| R19 | `shell.tsx:66`, `risk/page.tsx:87` | `window.confirm` | Native dialogs follow the OS locale, not the app locale, and cannot show Arabic copy reliably — must become in-app dialogs (see §4.3) |
| R20 | `app/globals.css:47-68` | Print CSS: `@page`, `.print-page`, `main { margin: 0 }` | No RTL print handling; the Arabic PDF export needs `dir` propagation and Arabic font embedding in print |

### 5.2 Must decide (not automatic)

- **Numerals**: Western (0-9) vs Eastern Arabic (٠-٩) for EGP figures, and whether
  charts/tables/formulas keep Western digits (standard in Egyptian financial documents).
- **Formulas stay LTR**: `C(x) = c0 + c1·x + …`, `π″(x*) = −C″(x*)`, `Te = (To + 4Tm + Tp)/6`
  are LTR mathematics — they need `dir="ltr"` wrappers in RTL pages, not translation.
- **Mixed-direction text**: "EGP 825,000", "103 / mo", "G-1–G-5", "S1–S8", "A–K" inside
  Arabic sentences need bidi isolation (`<bdi>` / `unicode-bidi: isolate`) or the
  numbers will reorder.
- **Chart/category labels**: Recharts tooltips, legends and axis ticks are English
  strings from the same dictionary — but the *layout* flip (R12) is independent of the
  *string* translation.
- **The "★" active marker** (`scenarios/page.tsx:237`) and "✓"/"!" gate icons are
  direction-neutral, but their *position* (suffix in a header, leading circle) is not.

## 6. What to remove / redesign / keep

### 6.1 Remove (delete outright)

- The 12-KPI wall as a pattern: Overview (12), Financial (12), PERT (12). Replace with
  a verdict-led summary (see §6.2). The `Kpi` component itself can stay for the few
  places it is genuinely summary data (Risk 4, Market 5).
- The duplicated DRAFT signalling: keep **one** DRAFT indicator per screen (header pill),
  delete the rest (PageHeader badge, callout repetition, sidebar pill, footer line,
  report watermark duplication — keep the watermark only in the printed document).
- The competitor table's "Not verified — not shown" column (10 identical cells) —
  replace with a single note.
- The "Gross ratio" KPI next to "Net ROI" (Financial, Scenarios comparison) — keep the
  gross ratio only inside the FormulaTrace note where it is explained.
- The duplicated "Feasibility status" card on Overview (its content is the DRAFT
  callout + gate list).
- The duplicated CPM definition text (card subtitle vs table caption, Scheduling).
- The duplicated sensitivity caption (Financial) and the duplicated "Reading the
  comparison" callout (Scenarios).
- `window.confirm` (2 sites) — replace with in-app confirm dialogs.
- The "Load Lecture 6/5 example" overwrite-without-confirm buttons — add a confirm.
- The navy `GraduationCap` logo tile if the new identity replaces it (do not keep two
  brand marks).

### 6.2 Redesign (same content, new composition)

- **Overview**: verdict-first. One verdict block (recommendation + break-even + payback
  + the one gate that matters), then a single cash-flow chart with the payback point
  marked, then gates, then risks. Maximum 4 summary figures.
- **Financial**: two-column simulator (inputs left, live outputs right) with the worked
  derivation as a collapsible "Show your working" section, not 9 stacked grey boxes.
  One chart for sensitivity; the monthly model table with a non-wrapping numeric font.
- **Scenarios**: a comparison-first layout — one editable table (scenarios as columns,
  inputs as rows) replacing the three 12-field cards; the chart plots Year-1 and
  3-year on separate axes or as indexed values.
- **Market**: competitor landscape as a positioning statement + a compact list; SWOT as
  a real 2×2 with more than one bullet per quadrant or as prose; source register with
  confidence as a filter, not a pill per row.
- **Technical**: workflows as a stepper/timeline, not 26 identical rows; checklist as a
  status list with real states; personnel as a small table with currency formatting.
- **Location**: tabbed or anchored sections (A/B/C) with a sticky sub-nav; crossover
  charts with a marked crossover point and units on both axes.
- **Nonlinear**: real formula rendering (KaTeX/MathML or styled HTML with sup/sub);
  charts with x* and min-AVC marked; derivation as steps, not paragraphs.
- **Scheduling**: editor as a side panel that opens on demand (not a permanently empty
  card); activity rows as a table, not 11 button pairs; one CPM table per screen.
- **Gantt/Network**: full-height diagrams that use the viewport; larger nodes/bars;
  click-to-inspect on both; Network nodes with readable text at 1440px.
- **PERT**: one KPI set for the build; classroom panels collapsed by default; target
  input visually coupled to the probability it drives (slider + number).
- **Crashing**: chart with cost, benefit and net lines; step-through as a slider with
  the step table filtered to the selected step.
- **Risk**: register as a proper responsive table (or card list on mobile) with
  wrapping text and visible P/I values; matrix larger with labelled cells; gate card
  whose title matches its state.
- **Report**: a table of contents + section nav; cover with the verdict as the hero;
  yearly table with complete Year 2/3 figures; watermark only in print.
- **Shell**: sidebar with the scenario switcher at the top (or in the header), visible
  Assurance group without scrolling, prev/next navigation, and a mobile nav that shows
  groups, not 14 pills.
- **Charts (global)**: a chart system with a marked "answer" (payback point, crossover,
  optimum, break-even), units on axes, and a colour system that is not just navy/teal.

### 6.3 Keep (do not redesign)

- The engine/store architecture and the traceability pattern (formula → substitution →
  result) — restyle, do not remove.
- The EvidenceBadge distinction and the "never present an assumption as fact" copy.
- The draft/validate-then-commit pattern on Financial/Scenarios.
- The two-step inline delete (Location, Scheduling) — extend it to Risk and scenarios.
- The risk-matrix click-to-filter interaction (make it legible instead).
- The predecessor chip picker (Scheduling).
- The gate-controlled DRAFT watermark *concept* (fix the rendering).
- All copy accuracy: numbers, sources S1–S8, discrepancy notes D1–D6, findings E-01–E-06.
- The print-to-PDF flow (improve, do not replace with a new export mechanism in phase 1).

## 7. Priority ranking for the redesign

| Priority | Item | Why | Screens |
|---|---|---|---|
| **P0** | Kill the KPI wall; verdict-led Overview | The single biggest generic-pattern driver; the verdict is currently quieter than the data | Overview, Financial, PERT |
| **P0** | RTL/LTR foundation (R1–R6, R15–R16): `dir`/`lang`, Arabic font, logical properties for sidebar/KPI/tables, locale-aware `formatEGP`/`fmtDate` | Blocks the entire bilingual requirement; every other fix sits on it | All (layout, shell, ui, types) |
| **P0** | Fix Risk overflow + blank selects + truncation | The only desktop overflow; the register is unusable for reading at 1440px and 390px | Risk |
| **P0** | i18n string extraction for the ~640 app strings + dictionary structure | Largest work item; determines the translation workflow | All pages, shell, ui |
| **P1** | Chart system: mark the answer (payback, crossover, x*, break-even), units on axes, fix Overview bars | Charts currently show data without showing the finding | Overview, Location, Nonlinear, Scenarios, Crashing |
| **P1** | DRAFT de-duplication (one indicator per screen) | Loudest repetition in the product | Overview, Report, shell |
| **P1** | Gantt/Network full-height redesign with legible nodes/bars | Two screens are mostly empty space | Gantt, Network |
| **P1** | Scenarios comparison-first layout + delete + fix "Admin + other" lossy field | Data-integrity defect + worst repetition (36 inputs) | Scenarios |
| **P1** | RTL for SVG diagrams + Recharts (R9–R12, R17) | Diagrams are core content; mirroring is not automatic | Gantt, Network, all charts, Risk |
| **P1** | RTL for `→` arrows and mixed-direction text (R13 + §5.2 bidi) | 97 occurrences; wrong-direction arrows actively mislead | Technical, Market, Overview, Report |
| **P2** | Financial derivation as collapsible "working" + numeric table fix | Longest interaction page; wrapping numbers | Financial |
| **P2** | Report TOC + section nav + complete Year 2/3 table + print watermark fix | 10,703px unnavigable document | Report |
| **P2** | Replace `window.confirm` with in-app dialogs; confirm on "Load Lecture N example" | Unlocalisable + destructive without undo | Shell, Risk, Location, Nonlinear |
| **P2** | Forms: currency-formatted inputs, visible percent handling, dirty/stale indicators | 80 inputs; edits are invisible until they propagate | Financial, Technical, Location, PERT |
| **P2** | Market competitor column + SWOT + source-register hierarchy | Honest content, wasteful presentation | Market |
| **P2** | Engine-string strategy (message keys at the UI boundary for `stopRecommendation` etc.) | ~630 lib strings; engines are read-only | Scheduling, Location, Nonlinear, Finance |
| **P3** | Navigation: prev/next, breadcrumbs, switcher placement, mobile grouped nav | Wayfinding, not correctness | Shell, all pages |
| **P3** | Technical workflows as stepper; Scheduling editor as on-demand panel | Density/empty-space fixes | Technical, Scheduling |
| **P3** | Crashing multi-line chart + step slider; PERT target slider | Chart/controls polish | Crashing, PERT |
| **P3** | Print preview / page-count feedback for the report PDF | Export confidence | Report |

## Appendix — evidence index

- Screenshots (1440px full-page, pristine `eb4dc13` production build, zero console
  errors): `/tmp/audit-shots/overview.png`, `market.png`, `technical.png`,
  `financial.png`, `scenarios.png`, `location.png`, `nonlinear.png`, `scheduling.png`,
  `gantt.png`, `network.png`, `pert.png`, `crashing.png`, `risk.png`, `report.png`;
  mobile (390px): `overview-mobile.png`, `risk-mobile.png`, `financial-mobile.png`.
  (First-pass screenshots in the same directory dated before the pristine run were taken
  against the concurrently-modified tree and are superseded; the `-top.png` crops are
  1,400–1,800px excerpts of the same files.)
- Measured page heights and overflow: §1.3 (from the screenshot run's DOM metrics).
- Component counts: §1.3 (grep counts over `app/` + `components/` at `eb4dc13`).
- String counts: §4 (regex counts; see method note there).
- Production build: `npm run build` exit 0, 17 routes, from a pristine
  `git archive eb4dc13` copy (the in-repo tree could not be built cleanly during the
  audit because sibling workstreams were mid-edit; see the note at the top).
- Files referenced throughout use `eb4dc13` line numbers.
