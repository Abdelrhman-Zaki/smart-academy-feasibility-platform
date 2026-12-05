# Engine findings — workbook discrepancies found during implementation

Recorded 5 Dec 2026 by the calculation-engines workstream. Each finding was
independently verified against the v1.1 workbook (formulas, not just values)
and, where applicable, by hand recomputation. The engines follow the
mathematically correct value; the UI must show both the classroom/workbook
figure and the corrected figure with an explanation — never silently replace.

## E-01 — Lecture 4 "minimum duration 17 days" is the economic stop, not the technical minimum

- **Workbook reference:** `Crashing` sheet, A24/B24 — "Minimum duration
  (days)" is `=D22`, the duration after classroom step 3 (17 days).
- **Finding:** the network can technically reach **15 days**. After step 3
  (17 d, both paths critical): step 4 crashes b+e ($1,100 → 16 d;
  a–b–f = 6+9+1, c–d–e–f = 4+4+7+1); step 5 crashes b+d ($1,200 → 15 d;
  a–b–f = 6+8+1, c–d–e–f = 4+3+7+1). No further reduction is possible:
  path a–b–f has floor 6+8+1 = 15 (a uncrashable, b at crash floor 8,
  f at crash floor 1). Total extra cost at 15 d: $4,000; benefit
  5 × $1,000 = $5,000; net +$1,000 — still positive, but less than the
  +$1,300 at 17 d, so the **economic optimum remains 17 days**.
- **Engine behaviour:** `simulateCrashing` returns the technical minimum
  (15 d) and the economic optimum (17 d) separately; tests assert both.
- **UI rule:** the Crashing page must display both values with labels:
  "Classroom / economic stopping point: 17 days (net +$1,300)" and
  "Technical minimum: 15 days (net +$1,000)". The classroom sequence
  20→19→18→17 and the $1,100 joint-crash stop are reproduced exactly.

## E-02 — Workbook Nonlinear B23 mislabels the second derivative

- **Workbook reference:** `Nonlinear` sheet, A23/B23 — label says
  "Second derivative of profit at x* (π″ = 2c2 + 6c3·x*; < 0 proves a
  maximum)" but the formula `=2*B7+6*B8*B21` computes C″(x*) = +10.
- **Finding:** π″(3) = −C″(3) = **−10** (the v1.1 validation report §4 is
  right; the workbook label/formula pair is wrong — a +10 cannot be
  "< 0 proves a maximum").
- **Engine behaviour:** exposes both `secondDerivativeCost` (+10) and
  `secondDerivativeProfit` (−10), correctly signed. UI must use
  `secondDerivativeProfit` for the maximum test.

## E-03 — FIN-15 rounding (tolerance, not an error)

- Workbook expected value 2.0333 vs exact 2.03312; passes the workbook's
  own 0.001 tolerance. Displayed 203.3% is correct either way. Test
  asserts to 3 decimals.

## E-04 — Validation-report crossover total $139,560 does not reproduce

- Exact value from the workbook's coefficients is **$139,564.7**
  (19,000 + 6.9 × 17,473.15). Minor text rounding slip in the report §5.
  The engine returns the exact value; the UI shows the exact value.

## E-05 — Lecture 4 absolute normal/crash costs do not exist

- The board and workbook give crash **slopes only** (b 500, c 300, d 700,
  e 600, f 800 $/day). The engine represents them as normal $0 / crash
  $slope × days-saved so slopes reproduce exactly. Flagged in
  `lib/data/classroom.ts`; the UI must not present $0 normal costs as
  classroom figures.

## E-06 — Business-site "no break-even volume" vs trip-volume crossover

- **Blueprint §3.4 / LOC-02:** "no break-even volume between sites — Site B
  is cheaper at every volume" — that statement concerns **fixed costs
  alone** (setup + rent + security + operating, transport excluded).
- **Finding:** with transport included there IS a crossover in trips/month:
  **≈ 101.19 trips/month**. Below it Site B is cheaper; above it Site A
  is cheaper (at 40 trips/month: A EGP 859,680 vs B EGP 736,320).
- **Engine behaviour:** `businessCrossover` implements the trip-volume
  version and documents the distinction.
- **UI rule:** label it "transport-volume crossover (trips/month)" and
  state the fixed-cost-only reading alongside it, so the two statements
  never appear to contradict each other.
