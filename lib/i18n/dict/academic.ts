/**
 * `academic` dictionary namespace — the seven academic screens
 * (Location, Nonlinear, Scheduling Studio, Gantt, Network, PERT,
 * Time Crashing) plus the shared scheduling charts
 * (components/scheduling-charts.tsx).
 *
 * Engine-generated English strings are never rendered directly: validation
 * issues are localised by their `code`, crossover "no crossover" reasons
 * are re-derived from the site inputs, crashing stop recommendations are
 * re-derived from the simulation, and the taxi board discrepancies are
 * re-derived from the computed values. Activity / site / lecture names
 * are study data, not UI strings, and stay as entered.
 *
 * Formulas stay LTR (see <Formula> / <Ltr> in components/ui.tsx) and
 * numbers inside formulas use Western digits; prose numbers use the
 * locale formatters from useLocale().
 */
export const academicEn = {
  common: {
    days: "days",
    weeks: "weeks",
    day: "day",
    week: "week",
    yes: "Yes",
    no: "No",
    critical: "Critical",
    nonCritical: "Not critical",
    none: "none",
    startActivity: "start activity",
    invalidInputs: "Invalid inputs",
    cancel: "Cancel",
    deleteLabel: "Delete",
    confirmDelete: "Confirm delete",
    editLabel: "Edit",
    close: "Close",
    cheapest: "Cheapest",
    loading: "Loading…",
  },
  validation: {
    title: "This activity set has validation errors — CPM, PERT and crashing are paused until they are fixed",
    pertTitle: "Invalid PERT ordering — To ≤ Tm ≤ Tp is required",
    otherTitle: "Other schedule errors",
    duplicateId: (id: string) => `Duplicate activity id "${id}". Activity ids must be unique.`,
    missingPredecessor: (id: string, pred: string) =>
      `Activity "${id}" lists predecessor "${pred}", which does not exist in the activity set.`,
    selfDependency: (id: string) =>
      `Activity "${id}" lists itself as a predecessor. An activity cannot depend on itself.`,
    cycle: (path: string) =>
      `Circular dependency detected: ${path}. A schedule must be a directed acyclic graph (DAG).`,
    invalidDuration: (id: string) =>
      `Activity "${id}" has a duration that is not a positive finite number. Durations must be positive finite numbers.`,
    invalidPertOrder: (id: string) =>
      `Activity "${id}" has invalid PERT ordering. The ordering To ≤ Tm ≤ Tp is required.`,
    invalidCrashDuration: (id: string) =>
      `Activity "${id}" has a crash duration above its normal duration. Crash duration can never exceed normal duration.`,
    invalidCrashCost: (id: string) =>
      `Activity "${id}" has a crash cost below its normal cost. Crashing cannot cost less than the normal cost.`,
    fieldNegative: (field: string) => `${field} cannot be negative.`,
    fieldFinite: (field: string) => `${field} must be a finite number.`,
    unavailableTitle: "Schedule could not be computed",
    unavailableBody: "The activity set failed validation. Fix the issues above and try again.",
    ganttUnavailableTitle: "Gantt chart unavailable",
    ganttUnavailableBody: "Fix the activity-set validation errors in the Scheduling Studio first.",
    networkUnavailableTitle: "Network diagram unavailable",
    networkUnavailableBody: "Fix the activity-set validation errors in the Scheduling Studio first.",
    pertUnavailableTitle: "PERT unavailable",
    pertUnavailableBody: "The activity set is not a valid schedule.",
    multiPathWarningTitle: "Multiple critical paths — treat this probability with caution",
    multiPathWarning: (count: number, path: string) =>
      `Multiple critical paths exist (${count} found). The normal approximation uses the selected path (${path}) only; near-critical paths can also delay the project, so the stated probability is an upper bound, not a guarantee.`,
  },
  charts: {
    projectDuration: (duration: string, unit: string) => `Project duration: ${duration} ${unit}`,
    criticalPath: (index: number, total: number, path: string) =>
      total > 1 ? `Critical path ${index}: ${path}` : `Critical path: ${path}`,
    headers: {
      activity: "Activity",
      name: "Name",
      dur: "Dur.",
      es: "ES",
      ef: "EF",
      ls: "LS",
      lf: "LF",
      slack: "Slack",
      criticalCol: "Critical",
    },
    caption: (unit: string) =>
      `Forward pass ES = max predecessor EF (0 for starts); backward pass LF = min successor LS (project duration for terminals). Slack = LS − ES. Unit: ${unit}.`,
    ganttAria: (duration: string, unit: string) => `Gantt chart, project duration ${duration} ${unit}`,
    ganttCaption:
      "Solid bars are critical (slack 0) — the bar label also reads “Critical”. Hatched bars are non-critical; the dashed extension shows slack — the activity can slip that far without delaying the project. Time runs left to right in both languages; the timeline is never mirrored.",
    ganttSelectHint: "Click a row for details.",
    networkAria: (duration: string, unit: string) => `Network diagram, project duration ${duration} ${unit}`,
    networkCaption: (count: number) =>
      count > 1
        ? `Nodes are layered by topological depth. Solid dark nodes and thick arrows are the critical paths (${count} critical paths). Each node shows duration, ES, EF, LS, LF and slack. Dependency direction is never mirrored: predecessors are always to the left of their successors.`
        : "Nodes are layered by topological depth. Solid dark nodes and thick arrows are the critical path. Each node shows duration, ES, EF, LS, LF and slack. Dependency direction is never mirrored: predecessors are always to the left of their successors.",
    legendCritical: "Critical (slack 0)",
    legendNonCritical: "Non-critical",
    legendSlack: "Slack (can slip)",
    legendCriticalEdge: "Critical dependency",
    legendNonCriticalEdge: "Non-critical dependency",
    slackSuffix: (slack: string) => ` (+${slack} slack)`,
    unitLabel: "Time",
  },
  location: {
    eyebrow: "Module 6 · Location & Cost Analysis",
    title: "Location Comparison",
    description:
      "Three separate analyses. The optional physical centre is a business choice in EGP; the Lecture 6 exercises keep their original dollars, cubic metres, kilometres and Egyptian pounds — no currency is ever converted without an explicit rate.",
    decisionTitle: "Decision summary — business sites",
    decisionNoSites: "Add two sites to compare them and find the crossover.",
    decisionCheaper: (name: string, saving: string) => `${name} is cheaper by ${saving} over the working period.`,
    decisionAtBaseline: (trips: string, name: string) =>
      `At the baseline ${trips} trips/month, ${name} is cheaper.`,
    decisionCrossover: (trips: string) => `The sites cost the same at ${trips} trips/month — above that volume the ranking reverses.`,
    decisionNoCrossover: "The ranking does not reverse with trip volume for these two sites.",
    addSite: "+ Add site",
    newSiteName: (letter: string) => `Site ${letter} — new`,
    siteNameLabel: (id: string) => `Name of ${id}`,
    sectionATitle: "A. Optional physical centre — business comparison",
    sectionASub:
      "The online-only business does NOT inherit these costs. A physical centre is an explicit hybrid option, costed here on its own.",
    noSites: "No sites yet — add one to compare.",
    fields: {
      setup: "Setup (one-off, EGP)",
      rent: "Rent / month (EGP)",
      security: "Security / month (EGP)",
      operating: "Operating / month (EGP)",
      distance: "Distance (km)",
      trips: "Trips / month",
      costPerKm: "Cost / km (EGP)",
      period: "Working period (months)",
    },
    totals: {
      transportMonthly: "Transport / month = distance × trips × cost/km",
      monthlyTotal: "Monthly total",
      periodTotal: (months: string) => `Period total (${months} months)`,
    },
    comparison: {
      periodTotalLabel: (name: string) => `${name} — period total`,
      periodTotalSub: "Setup + monthly × months",
      differenceLabel: "Difference",
      differenceSub: (name: string) => `${name} is cheaper`,
    },
    crossoverTitle: "Transport-volume crossover (trips/month) — finding E-06",
    crossoverBody: (trips: string, total: string, cheaper: string, other: string, baselineTrips: string, baselineSaving: string) =>
      `The two sites cost the same at ${trips} trips/month (period total ${total} at the crossover). Below that volume ${cheaper} is cheaper; above it, ${other} becomes cheaper. At the baseline ${baselineTrips} trips/month, ${cheaper} is cheaper by ${baselineSaving}.`,
    fixedCostNote:
      "The blueprint's “no break-even volume” statement (§3.4 / LOC-02) concerns fixed costs alone — on setup + rent + security + operating, the cheaper site is cheaper at every volume. The crossover above is a different variable: it includes transport, which grows with trips. Both statements are true; they answer different questions.",
    noCrossoverPeriods:
      "The two sites use different working periods — a single crossover volume is not defined.",
    noCrossoverSameRate:
      "Both sites have the same transport cost per trip, so their cost gap never changes with trip volume — no crossover exists.",
    noCrossoverNegative: (trips: string) =>
      `The crossover would occur at ${trips} trips/month, which is not a feasible volume — the cheaper site stays cheaper for every positive trip volume.`,
    noCrossoverFallback: "Add two sites to compute a crossover.",
    chartXBusiness: "Trips / month",
    chartYBusiness: "Period total (EGP)",
    chartXClassroom: "Material quantity (m³)",
    chartYClassroom: "Total cost (USD)",
    crossoverMarker: (trips: string, total: string) => `Crossover: ${trips} trips/mo · ${total}`,
    classroomMarker: (qty: string, total: string) => `Crossover: ${qty} m³ · ${total}`,
    chartNoteBusiness:
      "The marked point is the crossover: the two cost lines cross there, and only there. Below it the lower line is the cheaper site; above it the other site is cheaper.",
    sectionBTitle: "B. Lecture 6 — highway site selection (classroom example)",
    sectionBSub:
      "Original units: USD, m³, km, $1.15 / m³ / km. Working period 17 weeks; the board treats 17 weeks as 4 months for rent.",
    loadLecture6: "Load Lecture 6 example",
    loadLecture6Confirm: "Reload Lecture 6 example?",
    loadLecture6ConfirmBody: "This replaces your classroom-site edits with the board values.",
    classroomFields: {
      distance: "Average distance (km)",
      quantity: "Material quantity (m³)",
      rate: "Hauling rate ($ / m³ / km)",
      setup: "Setup cost ($)",
      rent: "Rent / month ($)",
      rentMonths: "Rent period (months)",
      securityWeekly: "Security / week ($)",
      securityWeeks: "Working period (weeks)",
    },
    classroomTotals: {
      fixed: "Fixed = setup + rent×months + security×weeks",
      variable: "Variable = rate × distance × quantity",
      total: "Total cost",
    },
    classroomComparison: {
      siteATotal: "Site A total",
      siteBTotal: "Site B total",
      saving: "Saving",
      savingSub: (name: string, qty: string) => `${name} is cheaper at ${qty} m³`,
      fixedVariableSub: (fixed: string, variable: string) => `Fixed ${fixed} · variable ${variable}`,
    },
    classroomCrossoverTitle: "Crossover quantity — exact vs the lecturer's rounded coefficients",
    classroomCrossoverExact: (fixedA: string, rateA: string, fixedB: string, rateB: string, qty: string, total: string) =>
      `Exact coefficients: ${fixedA} + ${rateA}V = ${fixedB} + ${rateB}V → V* = ${qty} m³ (common total ${total}). Below V* Site A is cheaper; above it Site B is cheaper.`,
    classroomCrossoverRounded: (qty: string) =>
      `With the lecturer's rounded coefficients (6.9V vs 4.9V): V* = ${qty} m³. The two values differ only because of the rounding; the exact 17,473 m³ is the consistent one.`,
    classroomNoCrossoverSameRate:
      "Both sites have the same transport rate per m³, so their cost gap never changes with quantity — no crossover exists.",
    classroomNoCrossoverNegative: (qty: string) =>
      `The crossover would occur at ${qty} m³, which is not a feasible quantity — the cheaper site stays cheaper for every positive quantity.`,
    d3Title: "Board discrepancy D3 — not reproduced, not hidden",
    d3Body:
      "The board writes “V = 17.44 m³” for the crossover. That value does not reproduce from the board's own equation (19,000 + 6.9V = 53,160 + 4.945V gives V ≈ 17,473 m³). The board figure is shown here as transcribed and is not used anywhere.",
    sectionCTitle: "C. Lecture 6 — taxi operating cost (classroom example)",
    sectionCSub: "Original units: LE, km, LE/km. Annual distance 50,000 km with an extra 2,000 km case.",
    taxiFixedTitle: "Fixed costs (per year)",
    taxiVariableTitle: "Variable costs (per km, LE)",
    taxiFields: {
      garage: "Garage / month (LE)",
      insurance: "Insurance & taxes / year (LE)",
      depreciationYearly: "Depreciation / year (LE)",
      annualKm: "Annual distance (km)",
      extraKm: "Extra distance (km)",
      gasoline: "Gasoline",
      oil: "Oil",
      tires: "Tires",
      depreciationPerKm: "Depreciation (usage)",
      repairs: "Repairs",
      driver: "Driver",
    },
    taxiKpis: {
      fixedYear: "Fixed cost / year",
      fixedYearSub: "Garage×12 + insurance + fixed depreciation",
      costPerKmBoard: "Cost / km (board rate)",
      costPerKmBoardSub: (rate: string) => `Components sum to ${rate} LE/km`,
      totalAtAnnual: (km: string) => `Total at ${km} km`,
      totalAtAnnualSub: (variable: string) => `Variable ${variable}`,
      totalWithExtra: (extra: string) => `Total with +${extra} km`,
      totalWithExtraSub: (extraVariable: string) => `Extra variable ${extraVariable}`,
    },
    taxiTable: {
      headers: ["", "Board rate (0.44 LE/km)", "Component-sum rate (0.447 LE/km)"],
      variableCost: "Variable cost",
      totalCost: "Total cost",
      costPerKmNormal: "Cost / km, normal",
      costPerKmExtra: "Cost / km, with extra",
      caption:
        "Corrected totals use the board's stated rate 0.44 LE/km. The component-sum column shows what the totals would be at the exact sum of the components.",
    },
    discrepancyTitle: "Board arithmetic discrepancies (D4) — transcribed, corrected, never silently replaced",
    discrepancyRate: (componentRate: string) =>
      `The per-km components sum to ${componentRate} LE/km, but the board states the rate as 0.44 LE/km (truncated). Corrected totals below use the board's stated 0.44.`,
    discrepancySlip1: "Board slip 1: the board wrote variable cost 22,400 LE; 0.44 × 50,000 = 22,000 LE.",
    discrepancySlip2: "Board slip 2: the board wrote extra variable cost 898 LE; 0.44 × 2,000 = 880 LE.",
    discrepancySlip3:
      "Board slip 3: the board wrote total with extra distance 26,196 LE; even its own figures give 25,300 + 898 = 26,198 LE.",
    discrepancyDepreciation:
      "Note: depreciation appears both as a fixed 2,000 LE/year and as 0.15 LE/km usage — transcribed as written on the board.",
    boardVsCorrected: "Board as written vs corrected recomputation (at 0.44 LE/km):",
    boardVsHeaders: ["", "Board as written", "Corrected"],
    boardVsRows: {
      variableCost: "Variable cost",
      totalCost: "Total cost",
      extraVariable: "Extra variable cost",
      totalWithExtra: "Total with extra distance",
    },
    assumptionsTitle: "Assumptions on this page",
    assumptionsBody:
      "Business sites are compared over the same working period; change a period and the crossover is no longer defined. Classroom examples keep the board's units and are never converted to EGP.",
  },
  nonlinear: {
    eyebrow: "Module 10 · Nonlinear Cost Analysis",
    title: "Nonlinear Cost Analysis",
    description:
      "Lecture 5: a cubic cost function, a market price, and the questions a firm actually asks — how much to produce, what the lowest survivable price is, and how much it loses if it produces at the wrong price. Edit any coefficient and every answer recomputes.",
    loadLecture5: "Load Lecture 5 example",
    loadLecture5Confirm: "Reload Lecture 5 example?",
    loadLecture5ConfirmBody: "This replaces your cost-function edits with the Lecture 5 values.",
    costTitle: "Cost function",
    costSub: "C(x) = c0 + c1·x + c2·x² + c3·x³ · Feasible domain x ≥ 0.",
    fields: {
      c0: "c0 — fixed cost",
      c1: "c1 — linear coefficient",
      c2: "c2 — quadratic coefficient",
      c3: "c3 — cubic coefficient",
      price: "Market price Cm (per unit)",
      priceHint: "Marginal revenue = price in perfect competition.",
      capacity: "Capacity limit (max x)",
      shutdownPrice: "Shutdown test price",
      shutdownVolume: "Shutdown test volume x",
    },
    answersTitle: "Answers",
    answersSub: "All values from the engine — nothing here is typed in by hand.",
    optimumLabel: "Optimal volume x*",
    optimumInterior: "Interior stationary point",
    optimumBoundary: "Boundary optimum",
    optimumNone: "No finite maximum",
    optimumNoneSub: "Unbounded — see note",
    maxProfitLabel: "Maximum profit",
    maxProfitSub: (x: string) => `π(${x})`,
    maxProfitNoneSub: "No finite maximum exists",
    minAvcLabel: "Minimum AVC",
    minAvcSub: (x: string) => `at x = ${x}`,
    minPriceLabel: "Minimum acceptable price",
    minPriceSub: "Below min AVC the firm shuts down in the short run",
    lossLabel: (price: string, x: string) => `Loss at price ${price}, x = ${x}`,
    lossSub: (revenue: string, cost: string) => `Revenue ${revenue} − cost ${cost}`,
    breakEvenLabel: "Break-even volumes",
    breakEvenNone: "None in [0, 100]",
    breakEvenSub: (price: string) => `Profit = 0 at Cm = ${price}`,
    unboundedTitle: "No finite maximum profit exists",
    unboundedC3Negative:
      "Profit is unbounded above: the cubic coefficient c3 < 0, so π(x) → +∞ as x → ∞. No finite maximum profit exists without a capacity limit.",
    unboundedQuadratic:
      "Profit is unbounded above: with c3 = 0 and c2 < 0, π(x) grows quadratically. No finite maximum profit exists without a capacity limit.",
    unboundedLinear:
      "Profit is unbounded above: marginal cost is constant below the market price, so every extra unit adds profit. No finite maximum profit exists without a capacity limit.",
    unboundedCapacityHint: "Set a capacity limit to evaluate the maximum within a feasible range.",
    capacityNote: (max: string) =>
      `A capacity limit of ${max} units was supplied, so the maximum is evaluated within [0, ${max}] even though profit is unbounded without it.`,
    noMinAvcLinear: "AVC is linear (c3 = 0), so it has no interior minimum — it is monotone in x.",
    noMinAvcNegative: (x: string) =>
      `The stationary point of AVC is at x = ${x}, outside the feasible domain x ≥ 0 — AVC is monotone on the feasible range.`,
    noMinAvcMaximum: "AVC″ = 2c3 < 0, so the stationary point of AVC is a maximum, not a minimum — AVC has no interior minimum.",
    derivationTitle: "Derivation — why x* is the optimum",
    derivationSub: "The second-derivative test is applied to profit, not to cost.",
    mcIntro: "Marginal cost is the derivative of the cost function: MC(x) = C′(x) = c1 + 2c2·x + 3c3·x². Profit is maximised where MC = Cm, i.e. 3c3·x² + 2c2·x + (c1 − Cm) = 0.",
    stationaryMaximum: "→ local maximum",
    stationaryMinimum: "→ local minimum",
    stationaryInflection: "→ inflection point",
    stationaryLine: (x: string, profit: string, pi2: string, verdict: string) =>
      `Stationary point x = ${x}: profit π = ${profit}; π″(x) = ${pi2} (${verdict}).`,
    rejectedRoot: (x: string) => `Root x = ${x} is rejected: it lies outside the feasible domain x ≥ 0.`,
    e02Title: "Workbook label corrected — finding E-02",
    e02Note: (c2: string) =>
      `The workbook's Nonlinear sheet labels C″(x*) = ${c2} as “π″” — that cell computes the second derivative of COST. The profit test needs π″ = −C″. The engine reports both, correctly signed: π″(x*) is negative here, so x* is a maximum.`,
    minAvcDerivation: (x: string, minAvc: string, totalCost: string) =>
      `Minimum AVC: AVC(x) = c1 + c2·x + c3·x², so AVC′(x) = c2 + 2c3·x = 0 at x = ${x}; AVC″ = 2c3 > 0 confirms a minimum, and min AVC = ${minAvc} is the lowest price the firm can accept in the short run. Total cost at that volume: C(${x}) = ${totalCost}.`,
    costChartTitle: "Total cost, revenue & profit",
    costChartSub: "π(x) = R(x) − C(x); the peak of the profit curve is x*.",
    mcChartTitle: "Marginal & average costs",
    mcChartSub: "MC crosses AVC at its minimum; the firm produces where MC = Cm.",
    xLabel: "Volume x",
    yLabelCost: "Value (currency units)",
    seriesTotalCost: "Total cost C(x)",
    seriesRevenue: "Revenue R(x)",
    seriesProfit: "Profit π(x)",
    seriesMc: "Marginal cost MC",
    seriesAvc: "Average variable cost AVC",
    seriesAtc: "Average total cost ATC",
    optimumMarker: (x: string, profit: string) => `Optimum x* = ${x} · profit ${profit}`,
    minAvcMarker: (x: string, value: string) => `Min AVC = ${value} at x = ${x}`,
    valuesTitle: "Function values",
    valuesSub: (price: string) => `At market price Cm = ${price}.`,
    valuesCaption:
      "Classroom check (Lecture 5 example): x* = 3, maximum profit 8, min AVC 5 at x = 2, C(2) = 20, loss −10 at price 5 and x = 2, break-even volumes ≈ 1.48 and ≈ 4.14.",
    valuesHeaders: ["x", "C(x)", "VC(x)", "MC(x)", "AVC(x)", "ATC(x)", "R(x)", "π(x)"],
    optimumRowLabel: "Optimum",
  },
  scheduling: {
    eyebrow: "Module 7 · Scheduling Studio",
    title: "Project Scheduling Studio",
    description:
      "The A–K platform build, computed live by the CPM engine. Add, edit or delete activities and every table, Gantt bar, network node, PERT figure and crashing step updates from the same model.",
    newActivity: "+ New activity",
    activitiesTitle: "Activities",
    activitiesSub: (count: number, duration: string) => `${count} activities · ${duration} working days`,
    activitiesSubInvalid: (count: number) => `${count} activities · invalid schedule`,
    activityMeta: (duration: string, preds: string, es: string, ef: string, slack: string) =>
      `${duration} d · after ${preds} · ES ${es} · EF ${ef} · slack ${slack}`,
    afterNone: "—",
    editorTitleNew: "New activity",
    editorTitleEdit: (id: string) => `Edit activity ${id}`,
    editorSub: "Deterministic duration = normal duration. Crash data is optional.",
    emptyEditorTitle: "No activity selected",
    emptyEditorBody:
      "Select an activity to edit it, or create a new one. Predecessors are the activities that must finish before this one starts. The engine validates missing predecessors, self-dependencies, cycles, durations and PERT ordering.",
    emptyEditorAction: "Create the first activity",
    fields: {
      id: "Activity ID",
      duration: "Duration (working days)",
      name: "Name",
      description: "Description",
      predecessors: "Predecessors",
      noPredecessors: "No other activities yet.",
      optimistic: "Optimistic (To)",
      mostLikely: "Most likely (Tm)",
      pessimistic: "Pessimistic (Tp)",
      crashable: "Crashable (can be shortened at a cost)",
      crashDuration: "Crash duration",
      normalCost: "Normal cost (EGP)",
      crashCost: "Crash cost (EGP)",
    },
    saveNew: "Add activity",
    saveEdit: "Save changes",
    cancel: "Cancel",
    cannotSave: "Cannot save",
    errIdRequired: "Activity id is required.",
    errNameRequired: "Activity name is required.",
    errIdExists: (id: string) => `Activity id "${id}" already exists. Ids must be unique.`,
    errSelfDep: (id: string) => `Activity "${id}" cannot depend on itself.`,
    cpmTitle: "CPM results — A–K build",
    cpmSub: "Forward pass: ES = max predecessor EF (0 for starts). Backward pass: LF = min successor LS (project duration for terminals). Slack = LS − ES.",
    lecture1Title: "Classroom — Lecture 1: bank new branch",
    lecture1Source:
      "Lecture 1 (Project_Management_Lectures.pdf) — bank new branch Gantt/network exercise; workbook CPM-PERT rows 27–34.",
    lecture1Note: (duration: string, path: string, b: string, c: string, e: string, f: string) =>
      `Expected: duration ${duration} weeks; critical path ${path}; slacks b ${b}, c ${c}, e ${e}, f ${f}. Sequential total 42 weeks; Gantt total 20 weeks. The board's network diagram shows c→g and f→g (discrepancies D5/D6 in the blueprint).`,
    lecture2Title: "Classroom — Lecture 2: CPM exercise",
    lecture2Source:
      "Lecture 2 (Project_Management_Lectures.pdf) — CPM exercise; workbook CPM-PERT rows 37–50. The lecture's “precedes” column lists successors; predecessors here are the inverse.",
    lecture2Note: (duration: string, path: string, b: string, e: string, f: string, g: string, h: string, k: string) =>
      `Expected: duration ${duration} weeks; critical path ${path}; slacks B ${b}, E ${e}, F ${f}, G ${g}, H ${h}, K ${k}. The lecture's “precedes” column lists successors; predecessors here are the inverse.`,
  },
  gantt: {
    eyebrow: "Module 7 · Gantt Chart",
    title: "Gantt Chart",
    description:
      "Bars are drawn directly from the CPM calculation — ES to EF, with slack shown as a dashed extension. Edit a duration or dependency in the Scheduling Studio and this chart moves with it.",
    viewBuild: "A–K build",
    viewLecture1: "Lecture 1 — bank",
    lecture1Note: (duration: string, path: string) =>
      `Lecture 1 bank branch: sequential total 42 weeks, Gantt total ${duration} weeks, critical path ${path}. Activity c runs weeks 4–13 (after b); the board's network diagram resolves the Gantt bar-start ambiguity (discrepancy D5).`,
    cardTitleBuild: "A–K platform build — Gantt",
    cardTitleLecture1: "Lecture 1 bank branch — Gantt",
    cardSub: (duration: string, unit: string, count: number) =>
      `Project duration ${duration} ${unit} · ${count} critical path${count === 1 ? "" : "s"}`,
    cardSubInvalid: "Schedule invalid",
    selectedTitle: (id: string, name: string) => `Activity ${id} — ${name}`,
    detailsTitle: "Activity details",
    slackBadge: (slack: string, unit: string) => `Slack ${slack} ${unit}`,
    durationBadge: (duration: string, unit: string) => `Duration ${duration} ${unit}`,
    esEfBadge: (es: string, ef: string) => `ES ${es} · EF ${ef}`,
    lsLfBadge: (ls: string, lf: string) => `LS ${ls} · LF ${lf}`,
    predsBadge: (preds: string) => `Predecessors: ${preds}`,
    summaryTitle: "Reading the chart",
    summaryBody:
      "Bars start at the earliest start (ES) and end at the earliest finish (EF). A bar that can slip without delaying the project carries a dashed slack extension to its latest finish (LF).",
  },
  network: {
    eyebrow: "Module 7 · Network Diagram & Critical Path",
    title: "Network Diagram & Critical Path",
    description:
      "Nodes are layered by topological depth from the same CPM result as the Studio and Gantt. Editing a dependency in the Studio re-layers this diagram automatically.",
    viewBuild: "A–K build",
    viewLecture1: "Lecture 1 — bank",
    viewLecture2: "Lecture 2 — CPM",
    cardTitle: (view: string) => `${view} — network diagram`,
    cardSub: (duration: string, unit: string) => `Project duration ${duration} ${unit}`,
    cardSubInvalid: "Schedule invalid",
    lecture1Note: (duration: string, path: string) =>
      `Expected: duration ${duration} weeks; critical path ${path}. The board's network diagram shows c→g and f→g, which is why c and f have slacks 6 and 2 (not 7 and 3) — discrepancy D6.`,
    lecture2Note: (duration: string, path: string) =>
      `Expected: duration ${duration} weeks; critical path ${path}. The lecture's “precedes” column lists successors; this diagram uses the inverse (predecessors).`,
    structureNote:
      "The graph is drawn in a fixed left-to-right coordinate system in both languages: time and dependency direction never reverse, so a predecessor is always to the left of its successor. Only the surrounding text is translated.",
  },
  pert: {
    eyebrow: "Module 8 · PERT Analysis",
    title: "PERT Analysis",
    description:
      "Three-point estimates for the A–K build. The critical path is the deterministic CPM path; PERT puts a distribution on it. Edit any To / Tm / Tp below and the expected duration, variance and deadline probability recompute.",
    buildCardTitle: "A–K build — three-point estimates",
    buildCardSub: "Edit To / Tm / Tp in place. Te, σ and σ² update from the engine.",
    headers: ["Activity", "To", "Tm", "Tp", "Te", "σ", "σ²"],
    invalidRow: "To ≤ Tm ≤ Tp is violated in this row.",
    probCardTitle: "Deadline probability — A–K build",
    probCardSub: "Target duration is your deadline. Z and the probability come from the normal CDF.",
    targetLabel: "Target duration (days)",
    targetHint: "Your deadline for the build.",
    expectedLabel: "Expected duration",
    pathVarianceLabel: "Path variance",
    projectSigmaLabel: "Project σ",
    probLabel: (target: string, unit: string) => `P(≤ ${target} ${unit})`,
    subCriticalPath: (path: string) => `Critical path ${path}`,
    subPathVariance: "Σ σ² on the critical path",
    subSigma: "√ path variance",
    subZ: (z: string) => `Z = ${z}`,
    interpTitle: "How to read this probability",
    interpBody:
      "Plain reading: on the stated assumptions there is roughly this chance of finishing by the target. The normal approximation uses the selected critical path only; near-critical paths can also delay the project, so the figure is an upper bound, not a guarantee.",
    workbookNote: "The workbook expects 73.50 days, σ 2.72, P(≤75 d) = 70.9% and P(≤70 d) = 9.9%.",
    panelHeaders: ["Activity", "To", "Tm", "Tp", "Te", "σ", "σ²", "On critical path"],
    panelCaption: "Te = (To + 4Tm + Tp) / 6 · σ = (Tp − To) / 6 · σ² = ((Tp − To) / 6)².",
    ex1Title: "Classroom — Lecture 3, Ex 1 (weeks)",
    ex1Source:
      "Lecture 3 Ex 1 (Project_Management_Lectures.pdf) — PERT paths a-f-g-c, a-b-c, d-e-c; workbook PERT-L3 rows 4–13.",
    ex1Expected: (path: string, te: string, joint: string, criticalOnly: string) =>
      `Expected: critical path ${path}, te ${te}; lecturer's joint probability (product of path probabilities) at 26 weeks = ${joint}; critical-path-only probability is also ${criticalOnly}.`,
    ex1Note:
      "Discrepancies D1/D2 (blueprint §3.5): the board's f-row Te cell reads 12.17 but its own path total 22.17 uses 6.83 — 6.83 is used here; the d-row σ² cell is unclear in the scan and 0.11 is used, as the board's σ_path 0.78 requires it.",
    ex2Title: "Classroom — Lecture 3, Ex 2 (days)",
    ex2Source:
      "Lecture 3 Ex 2 (Project_Management_Lectures.pdf) — PERT network by node pairs; workbook PERT-L3 rows 25–45.",
    ex2Expected: (path: string, te: string) =>
      `Expected: critical path ${path}, te ${te} days. P(≤20 days) ≈ 98% is a DERIVED verification — the classroom sheet asks for P(20 days) but does not show the final step.`,
    ex2Note: "The 98% figure is computed here from the lecture's own three-point estimates; it is not a value written on the board.",
    dTitle: "Board discrepancies D1/D2 — corrected, not hidden",
  },
  crashing: {
    eyebrow: "Module 9 · Economic Time Crashing",
    title: "Time Crashing",
    description:
      "Crash one day at a time — the cheapest activity (or set of activities, when several paths are critical) first — and recompute the critical path after every step. Crashing stops paying the moment the next day costs more than it saves.",
    buildCardTitle: "A–K build — economic crashing",
    buildCardSub: "Benefit per day saved is an owner-set input (OD-09). Change it and the optimum moves with it.",
    benefitLabel: "Financial benefit per day saved (EGP)",
    benefitHint: "Illustrative — owner-set input (OD-09). No verified value exists yet; the default EGP 10,000/day is illustrative.",
    useBenefitLabel:
      "Use a benefit per day (uncheck to see technical crashing only — the economic optimum is then unconfirmed, never invented)",
    baselineLabel: "Baseline duration",
    baselineSub: "Before any crashing",
    techMinLabel: "Technical minimum",
    techMinSub: (cost: string) => `Extra cost ${cost}`,
    econOptLabel: "Economic optimum",
    econOptSub: (step: string, net: string) => `Stop after step ${step} · net ${net}`,
    econOptUnconfirmed: "Unconfirmed",
    econOptUnconfirmedSub: "No benefit per day supplied",
    netAtMinLabel: "Net benefit at minimum",
    netAtMinSub: (duration: string, steps: string) => `At ${duration} days, ${steps} steps`,
    stopTitle: "Stop recommendation",
    stopNoBenefit: (min: string, cost: string) =>
      `No financial benefit per day saved was supplied, so no economic optimum can be confirmed. The technical minimum is ${min} days at +${cost} additional cost. Supply a verified benefit per day to find the economic optimum.`,
    stopNeverPays: (benefit: string, baseline: string) =>
      `Crashing never pays at ${benefit} per day saved: every one-day step costs more than it saves. Do not crash; keep the baseline duration of ${baseline} days.`,
    stopAllToMin: (min: string, benefit: string, net: string) =>
      `Crash all the way to the technical minimum of ${min} days: every step up to the minimum still pays at ${benefit} per day saved (net +${net}).`,
    stopAfterStep: (step: string, duration: string, net: string, nextIds: string, benefit: string, min: string, cost: string) =>
      `Stop after step ${step} at ${duration} days (net +${net}). The next step (crash ${nextIds}) costs more than the ${benefit} per day it saves. The ${min}-day technical minimum costs +${cost} and is not the economic optimum.`,
    crashAnywayTitle: "Crash anyway — the loss, stated before you accept it",
    crashAnywayBody: (loss: string, optNet: string, optDuration: string, minNet: string, minDuration: string) =>
      `Crashing past the economic optimum to the ${minDuration}-day technical minimum gives up ${loss} of net benefit (net falls from ${optNet} at ${optDuration} days to ${minNet} at ${minDuration} days). Only do this if the earlier finish is worth that loss for reasons outside this calculation.`,
    chartX: "Crashing step (days crashed)",
    chartY: "EGP",
    seriesNet: "Cumulative net benefit",
    seriesCost: "Cumulative cost",
    seriesBenefit: "Cumulative benefit",
    chartCaption:
      "Cumulative net benefit vs days crashed. The peak is the economic optimum; the curve falls after it. Cost and benefit are plotted alongside so the shape is explained, not just shown.",
    optimumMarker: (step: string, duration: string) => `Economic optimum: step ${step} · ${duration} days`,
    stepsLabel: "Step through the simulation",
    stepsHint: (shown: string, total: string) => `Reveal steps 1–${shown} of ${total}. Leave blank to show all steps.`,
    showAll: "Show all steps",
    jumpToOptimum: "Jump to economic optimum",
    tableHeaders: ["Step", "Crashed", "Duration after", "Step cost", "Cumulative cost", "Benefit", "Net / step", "Cumulative net"],
    tableCaption:
      "Each step crashes one day off every current critical path at the lowest possible cost, then recomputes CPM. Slope = (crash cost − normal cost) / (normal − crash duration).",
    workbookRef: (c5: string, c10: string, benefit: string, minCost: string) =>
      `Workbook reference: 5-day crash ${c5} → 67 d; 10-day crash ${c10} → 62 d (optimum at ${benefit}/day); minimum 55 d at ${minCost}. C, F and H are not crashable (no crash data defined).`,
    lecture4Title: "Classroom — Lecture 4: economic time crashing",
    lecture4Source:
      "Lecture 4 (Project_Management_Lectures.pdf) — economic time crashing; workbook Crashing rows 18–26. Benefit $1,000/day.",
    l4BaselineLabel: "Baseline",
    l4BaselineSub: "Paths a–b–f 18 d · c–d–e–f 20 d (critical)",
    l4EconLabel: "Classroom / economic stop",
    l4EconSub: (net: string, benefit: string) => `Net +${net} · benefit ${benefit}`,
    l4TechLabel: "Technical minimum",
    l4TechSub: (cost: string) => `Net +$1,000 · cost +${cost}`,
    l4StopLabel: "Stop rule",
    l4StopSub: "b+e costs $1,100/day > $1,000 benefit — stop",
    e01Title: "Two different answers — do not confuse them (finding E-01)",
    e01Body:
      "17 days is the classroom / economic stopping point (net +$1,300): after step 3 both paths are critical and the cheapest joint crash (b+e) costs $1,100/day, more than the $1,000/day benefit. The technical minimum is 15 days (net +$1,000): continuing with b+e → 16 d, then b+d → 15 d. No further reduction is possible — path a–b–f has a floor of 6+8+1 = 15 (a cannot crash, b at its 8-day floor, f at its 1-day floor). The economic optimum stays 17 days because +$1,300 > +$1,000. The workbook labels 17 days “Minimum duration”; that label describes the classroom stop, not the technical minimum.",
    l4TableCaption:
      "Full simulation at $1,000/day benefit. Steps 1–3 are the classroom sequence (20→19→18→17); steps 4–5 continue to the technical minimum (16→15).",
    l4EngineCheck: (step: string, duration: string, net: string, min: string, cost: string) =>
      `Engine check: economic optimum at step ${step} (${duration} days, net +${net}); technical minimum ${min} days at +${cost}. Activity a cannot crash (6 → 6 days; its cost/day is crossed out on the board).`,
    e05Title: "Board gives slopes only — finding E-05",
    e05Body:
      "The board gives crash slopes only (b 500, c 300, d 700, e 600, f 800 $/day); absolute normal/crash costs are not on the board — the engine represents them as $0 normal / $slope×days crash so the slopes reproduce exactly.",
    slopesTitle: "Crash slopes (classroom)",
    slopesHeaders: ["Activity", "Normal → crash", "Slope ($/day)"],
    durationAfter: (d: string) => `${d} d`,
  },
};

export const academicAr: typeof academicEn = {
  common: {
    days: "يومًا",
    weeks: "أسبوعًا",
    day: "يوم",
    week: "أسبوع",
    yes: "نعم",
    no: "لا",
    critical: "حرج",
    nonCritical: "غير حرج",
    none: "لا شيء",
    startActivity: "نشاط بداية",
    invalidInputs: "مدخلات غير صالحة",
    cancel: "إلغاء",
    deleteLabel: "حذف",
    confirmDelete: "تأكيد الحذف",
    editLabel: "تعديل",
    close: "إغلاق",
    cheapest: "الأرخص",
    loading: "جارٍ التحميل…",
  },
  validation: {
    title: "مجموعة الأنشطة هذه بها أخطاء تحقق — يتوقف حساب المسار الحرج وبيرت وضغط المدة حتى إصلاحها",
    pertTitle: "ترتيب بيرت غير صالح — يشترط To ≤ Tm ≤ Tp",
    otherTitle: "أخطاء أخرى في الجدول",
    duplicateId: (id: string) => `معرّف نشاط مكرر "${id}". يجب أن تكون معرّفات الأنشطة فريدة.`,
    missingPredecessor: (id: string, pred: string) =>
      `النشاط "${id}" يذكر سلفًا "${pred}" غير موجود في مجموعة الأنشطة.`,
    selfDependency: (id: string) =>
      `النشاط "${id}" يذكر نفسه سلفًا له. لا يمكن لنشاط أن يعتمد على نفسه.`,
    cycle: (path: string) =>
      `تم اكتشاف تبعية دائرية: ${path}. يجب أن يكون الجدول رسمًا بيانيًا موجّهًا بلا دورات (DAG).`,
    invalidDuration: (id: string) =>
      `النشاط "${id}" له مدة ليست عددًا موجبًا محدودًا. يجب أن تكون المدد أعدادًا موجبة محدودة.`,
    invalidPertOrder: (id: string) =>
      `النشاط "${id}" له ترتيب بيرت غير صالح. يشترط الترتيب To ≤ Tm ≤ Tp.`,
    invalidCrashDuration: (id: string) =>
      `النشاط "${id}" له مدة مضغوطة أكبر من مدته الطبيعية. لا يمكن أن تتجاوز مدة الضغط المدة الطبيعية أبدًا.`,
    invalidCrashCost: (id: string) =>
      `النشاط "${id}" له تكلفة ضغط أقل من تكلفته الطبيعية. لا يمكن أن يكون الضغط أرخص من التكلفة الطبيعية.`,
    fieldNegative: (field: string) => `${field} لا يمكن أن يكون سالبًا.`,
    fieldFinite: (field: string) => `${field} يجب أن يكون عددًا محدودًا.`,
    unavailableTitle: "تعذّر حساب الجدول",
    unavailableBody: "فشلت مجموعة الأنشطة في التحقق. أصلح المشكلات أعلاه وحاول مجددًا.",
    ganttUnavailableTitle: "مخطط جانت غير متاح",
    ganttUnavailableBody: "أصلح أخطاء التحقق في مجموعة الأنشطة في استوديو الجدولة أولًا.",
    networkUnavailableTitle: "مخطط الشبكة غير متاح",
    networkUnavailableBody: "أصلح أخطاء التحقق في مجموعة الأنشطة في استوديو الجدولة أولًا.",
    pertUnavailableTitle: "تحليل بيرت غير متاح",
    pertUnavailableBody: "مجموعة الأنشطة ليست جدولًا صالحًا.",
    multiPathWarningTitle: "توجد مسارات حرجة متعددة — تعامل مع هذا الاحتمال بحذر",
    multiPathWarning: (count: number, path: string) =>
      `توجد مسارات حرجة متعددة (${count}). يستخدم التقريب الطبيعي المسار المحدد (${path}) فقط؛ والمسارات شبه الحرجة قد تؤخر المشروع أيضًا، لذا فإن الاحتمال المذكور حدٌّ أعلى وليس ضمانًا.`,
  },
  charts: {
    projectDuration: (duration: string, unit: string) => `مدة المشروع: ${duration} ${unit}`,
    criticalPath: (index: number, total: number, path: string) =>
      total > 1 ? `المسار الحرج ${index}: ${path}` : `المسار الحرج: ${path}`,
    headers: {
      activity: "النشاط",
      name: "الاسم",
      dur: "المدة",
      es: "البدء المبكر",
      ef: "الانتهاء المبكر",
      ls: "البدء المتأخر",
      lf: "الانتهاء المتأخر",
      slack: "الفائض",
      criticalCol: "حرج",
    },
    caption: (unit: string) =>
      `الممر الأمامي: البدء المبكر = أكبر انتهاء مبكر للسلف (0 لأنشطة البداية)؛ والممر الخلفي: الانتهاء المتأخر = أصغر بدء متأخر للخلف (مدة المشروع للأنشطة النهائية). الفائض = البدء المتأخر − البدء المبكر. الوحدة: ${unit}.`,
    ganttAria: (duration: string, unit: string) => `مخطط جانت، مدة المشروع ${duration} ${unit}`,
    ganttCaption:
      "الأشرطة المصمتة حرجة (الفائض 0) — ويُقرأ وصف الشريط أيضًا «حرج». والأشرطة المخططة غير حرجة؛ والامتداد المتقطع يوضح الفائض — أي أن النشاط يمكن أن يتأخر بهذا القدر دون تأخير المشروع. يسير الزمن من اليسار إلى اليمين في كلتا اللغتين؛ ولا يُعكَس الخط الزمني أبدًا.",
    ganttSelectHint: "انقر على صف لعرض التفاصيل.",
    networkAria: (duration: string, unit: string) => `مخطط الشبكة، مدة المشروع ${duration} ${unit}`,
    networkCaption: (count: number) =>
      count > 1
        ? `العقد مرتبة في طبقات حسب العمق الطوبولوجي. العقد الداكنة المصمتة والأسهم السميكة هي المسارات الحرجة (${count} مسارات حرجة). تعرض كل عقدة المدة والبدء المبكر والانتهاء المبكر والبدء المتأخر والانتهاء المتأخر والفائض. لا يُعكَس اتجاه التبعية أبدًا: السلف دائمًا على يسار خلفه.`
        : "العقد مرتبة في طبقات حسب العمق الطوبولوجي. العقد الداكنة المصمتة والأسهم السميكة هي المسار الحرج. تعرض كل عقدة المدة والبدء المبكر والانتهاء المبكر والبدء المتأخر والانتهاء المتأخر والفائض. لا يُعكَس اتجاه التبعية أبدًا: السلف دائمًا على يسار خلفه.",
    legendCritical: "حرج (الفائض 0)",
    legendNonCritical: "غير حرج",
    legendSlack: "فائض (يمكن تأخيره)",
    legendCriticalEdge: "تبعية حرجة",
    legendNonCriticalEdge: "تبعية غير حرجة",
    slackSuffix: (slack: string) => ` (+${slack} فائض)`,
    unitLabel: "الزمن",
  },
  location: {
    eyebrow: "الوحدة 6 · تحليل الموقع والتكلفة",
    title: "مقارنة المواقع",
    description:
      "ثلاثة تحليلات منفصلة. المركز المادي اختياري للنشاط التجاري ويُحسب بالجنيه المصري؛ أما تمرينات المحاضرة 6 فتحتفظ بوحداتها الأصلية — الدولار والمتر المكعب والكيلومتر والجنيه المصري — ولا يُحوَّل أي مبلغ من عملة إلى أخرى دون سعر صرف صريح.",
    decisionTitle: "ملخص القرار — مواقع النشاط التجاري",
    decisionNoSites: "أضف موقعين لمقارنتهما وإيجاد نقطة التقاطع.",
    decisionCheaper: (name: string, saving: string) => `${name} أرخص بمقدار ${saving} على مدى فترة العمل.`,
    decisionAtBaseline: (trips: string, name: string) =>
      `عند الأساس ${trips} رحلة/شهر، يكون ${name} أرخص.`,
    decisionCrossover: (trips: string) => `يتساوى الموقعان في التكلفة عند ${trips} رحلة/شهر — وفوق هذا الحجم ينعكس الترتيب.`,
    decisionNoCrossover: "لا ينعكس الترتيب مع حجم الرحلات لهذين الموقعين.",
    addSite: "+ إضافة موقع",
    newSiteName: (letter: string) => `موقع ${letter} — جديد`,
    siteNameLabel: (id: string) => `اسم ${id}`,
    sectionATitle: "أ. المركز المادي الاختياري — مقارنة تجارية",
    sectionASub:
      "النشاط القائم على الإنترنت فقط لا يرث هذه التكاليف. المركز المادي خيار هجين صريح، ويُحسب هنا على حدة.",
    noSites: "لا توجد مواقع بعد — أضف موقعًا للمقارنة.",
    fields: {
      setup: "التجهيز (مرة واحدة، ج.م.)",
      rent: "الإيجار / شهر (ج.م.)",
      security: "الأمن / شهر (ج.م.)",
      operating: "التشغيل / شهر (ج.م.)",
      distance: "المسافة (كم)",
      trips: "الرحلات / شهر",
      costPerKm: "التكلفة / كم (ج.م.)",
      period: "فترة العمل (أشهر)",
    },
    totals: {
      transportMonthly: "النقل / شهر = المسافة × الرحلات × التكلفة/كم",
      monthlyTotal: "الإجمالي الشهري",
      periodTotal: (months: string) => `إجمالي الفترة (${months} شهرًا)`,
    },
    comparison: {
      periodTotalLabel: (name: string) => `${name} — إجمالي الفترة`,
      periodTotalSub: "التجهيز + الشهري × الأشهر",
      differenceLabel: "الفرق",
      differenceSub: (name: string) => `${name} أرخص`,
    },
    crossoverTitle: "نقطة تقاطع حجم النقل (رحلة/شهر) — النتيجة E-06",
    crossoverBody: (trips: string, total: string, cheaper: string, other: string, baselineTrips: string, baselineSaving: string) =>
      `يتساوى الموقعان في التكلفة عند ${trips} رحلة/شهر (إجمالي الفترة ${total} عند نقطة التقاطع). وتحت هذا الحجم يكون ${cheaper} أرخص؛ وفوقه يصبح ${other} أرخص. وعند الأساس ${baselineTrips} رحلة/شهر، يكون ${cheaper} أرخص بمقدار ${baselineSaving}.`,
    fixedCostNote:
      "عبارة المخطط «لا توجد نقطة تعادل للحجم» (§3.4 / LOC-02) تخص التكاليف الثابتة وحدها — فعلى أساس التجهيز + الإيجار + الأمن + التشغيل، يكون الموقع الأرخص أرخص عند كل حجم. أما نقطة التقاطع أعلاه فمتغير مختلف: فهي تشمل النقل الذي ينمو مع الرحلات. والعبارة والقول كلاهما صحيحان؛ فهما يجيبان عن سؤالين مختلفين.",
    noCrossoverPeriods:
      "يستخدم الموقعان فترتي عمل مختلفتين — فلا يمكن تعريف حجم تقاطع واحد.",
    noCrossoverSameRate:
      "تكلفة النقل لكل رحلة متساوية في الموقعين، فلا يتغير فرق التكلفة مع حجم الرحلات — ولا توجد نقطة تقاطع.",
    noCrossoverNegative: (trips: string) =>
      `ستقع نقطة التقاطع عند ${trips} رحلة/شهر، وهو حجم غير ممكن — فيبقى الموقع الأرخص أرخص عند كل حجم موجب للرحلات.`,
    noCrossoverFallback: "أضف موقعين لحساب نقطة التقاطع.",
    chartXBusiness: "الرحلات / شهر",
    chartYBusiness: "إجمالي الفترة (ج.م.)",
    chartXClassroom: "كمية المواد (م³)",
    chartYClassroom: "التكلفة الإجمالية (دولار)",
    crossoverMarker: (trips: string, total: string) => `التقاطع: ${trips} رحلة/شهر · ${total}`,
    classroomMarker: (qty: string, total: string) => `التقاطع: ${qty} م³ · ${total}`,
    chartNoteBusiness:
      "النقطة المعلَّمة هي نقطة التقاطع: يلتقي عندها خطا التكلفة، ولا يلتقيان في غيرها. وتحتها يكون الخط الأدنى هو الموقع الأرخص؛ وفوقها يكون الموقع الآخر أرخص.",
    sectionBTitle: "ب. المحاضرة 6 — اختيار موقع الطريق السريع (تمرين صفي)",
    sectionBSub:
      "الوحدات الأصلية: دولار، م³، كم، 1.15 دولار / م³ / كم. فترة العمل 17 أسبوعًا؛ وتعامل السبورة 17 أسبوعًا على أنها 4 أشهر للإيجار.",
    loadLecture6: "تحميل مثال المحاضرة 6",
    loadLecture6Confirm: "إعادة تحميل مثال المحاضرة 6؟",
    loadLecture6ConfirmBody: "سيؤدي هذا إلى استبدال تعديلاتك على مواقع التمرين الصفي بقيم السبورة.",
    classroomFields: {
      distance: "متوسط المسافة (كم)",
      quantity: "كمية المواد (م³)",
      rate: "سعر النقل (دولار / م³ / كم)",
      setup: "تكلفة التجهيز (دولار)",
      rent: "الإيجار / شهر (دولار)",
      rentMonths: "فترة الإيجار (أشهر)",
      securityWeekly: "الأمن / أسبوع (دولار)",
      securityWeeks: "فترة العمل (أسابيع)",
    },
    classroomTotals: {
      fixed: "الثابت = التجهيز + الإيجار×الأشهر + الأمن×الأسابيع",
      variable: "المتغير = السعر × المسافة × الكمية",
      total: "التكلفة الإجمالية",
    },
    classroomComparison: {
      siteATotal: "إجمالي الموقع أ",
      siteBTotal: "إجمالي الموقع ب",
      saving: "الوفير",
      savingSub: (name: string, qty: string) => `${name} أرخص عند ${qty} م³`,
      fixedVariableSub: (fixed: string, variable: string) => `ثابت ${fixed} · متغير ${variable}`,
    },
    classroomCrossoverTitle: "كمية التقاطع — الدقيق مقابل معاملات المحاضر المقرّبة",
    classroomCrossoverExact: (fixedA: string, rateA: string, fixedB: string, rateB: string, qty: string, total: string) =>
      `المعاملات الدقيقة: ${fixedA} + ${rateA}V = ${fixedB} + ${rateB}V ← V* = ${qty} م³ (الإجمالي المشترك ${total}). وتحت V* يكون الموقع أ أرخص؛ وفوقه يكون الموقع ب أرخص.`,
    classroomCrossoverRounded: (qty: string) =>
      `بالمعاملات المقرّبة للمحاضر (6.9V مقابل 4.9V): V* = ${qty} م³. ويختلف الرقمان بسبب التقريب فقط؛ والقيمة الدقيقة 17,473 م³ هي المتسقة.`,
    classroomNoCrossoverSameRate:
      "سعر النقل لكل م³ متساوٍ في الموقعين، فلا يتغير فرق التكلفة مع الكمية — ولا توجد نقطة تقاطع.",
    classroomNoCrossoverNegative: (qty: string) =>
      `ستقع نقطة التقاطع عند ${qty} م³، وهي كمية غير ممكنة — فيبقى الموقع الأرخص أرخص عند كل كمية موجبة.`,
    d3Title: "اختلاف السبورة D3 — لم يُعاد إنتاجه ولم يُخفَ",
    d3Body:
      "تكتب السبورة «V = 17.44 م³» لنقطة التقاطع. وهذه القيمة لا تتولد من معادلة السبورة نفسها (19,000 + 6.9V = 53,160 + 4.945V تعطي V ≈ 17,473 م³). ويُعرض رقم السبورة هنا كما نُقل ولا يُستخدم في أي موضع.",
    sectionCTitle: "ج. المحاضرة 6 — تكلفة تشغيل التاكسي (تمرين صفي)",
    sectionCSub: "الوحدات الأصلية: جنيه مصري، كم، جنيه/كم. المسافة السنوية 50,000 كم مع حالة إضافية 2,000 كم.",
    taxiFixedTitle: "التكاليف الثابتة (في السنة)",
    taxiVariableTitle: "التكاليف المتغيرة (لكل كم، بالجنيه)",
    taxiFields: {
      garage: "الجراج / شهر (جنيه)",
      insurance: "التأمين والضرائب / سنة (جنيه)",
      depreciationYearly: "الإهلاك / سنة (جنيه)",
      annualKm: "المسافة السنوية (كم)",
      extraKm: "المسافة الإضافية (كم)",
      gasoline: "البنزين",
      oil: "الزيت",
      tires: "الإطارات",
      depreciationPerKm: "الإهلاك (حسب الاستخدام)",
      repairs: "الإصلاحات",
      driver: "السائق",
    },
    taxiKpis: {
      fixedYear: "التكلفة الثابتة / سنة",
      fixedYearSub: "الجراج×12 + التأمين + الإهلاك الثابت",
      costPerKmBoard: "التكلفة / كم (سعر السبورة)",
      costPerKmBoardSub: (rate: string) => `مجموع المكونات يساوي ${rate} جنيه/كم`,
      totalAtAnnual: (km: string) => `الإجمالي عند ${km} كم`,
      totalAtAnnualSub: (variable: string) => `المتغير ${variable}`,
      totalWithExtra: (extra: string) => `الإجمالي مع +${extra} كم`,
      totalWithExtraSub: (extraVariable: string) => `المتغير الإضافي ${extraVariable}`,
    },
    taxiTable: {
      headers: ["", "سعر السبورة (0.44 جنيه/كم)", "سعر مجموع المكونات (0.447 جنيه/كم)"],
      variableCost: "التكلفة المتغيرة",
      totalCost: "التكلفة الإجمالية",
      costPerKmNormal: "التكلفة / كم، في الظروف العادية",
      costPerKmExtra: "التكلفة / كم، مع المسافة الإضافية",
      caption:
        "تستخدم الإجماليات المصححة سعر السبورة المعلن 0.44 جنيه/كم. ويوضح عمود مجموع المكونات ما ستكون عليه الإجماليات عند المجموع الدقيق للمكونات.",
    },
    discrepancyTitle: "اختلافات السبورة الحسابية (D4) — منقولة ومصححة، ولم تُستبدل في صمت",
    discrepancyRate: (componentRate: string) =>
      `مجموع مكونات التكلفة لكل كم يساوي ${componentRate} جنيه/كم، لكن السبورة تذكر السعر 0.44 جنيه/كم (مختصرًا). وتستخدم الإجماليات المصححة أدناه سعر السبورة المعلن 0.44.`,
    discrepancySlip1: "الخطأ 1 في السبورة: كتبت السبورة التكلفة المتغيرة 22,400 جنيه؛ و0.44 × 50,000 = 22,000 جنيه.",
    discrepancySlip2: "الخطأ 2 في السبورة: كتبت السبورة التكلفة المتغيرة الإضافية 898 جنيهًا؛ و0.44 × 2,000 = 880 جنيهًا.",
    discrepancySlip3:
      "الخطأ 3 في السبورة: كتبت السبورة الإجمالي مع المسافة الإضافية 26,196 جنيهًا؛ وحتى أرقامها هي تعطي 25,300 + 898 = 26,198 جنيهًا.",
    discrepancyDepreciation:
      "ملاحظة: يظهر الإهلاك مرتين — ثابتًا بقيمة 2,000 جنيه/سنة ومتغيرًا بقيمة 0.15 جنيه/كم — منقولًا كما كُتب على السبورة.",
    boardVsCorrected: "السبورة كما كُتبت مقابل إعادة الحساب المصححة (عند 0.44 جنيه/كم):",
    boardVsHeaders: ["", "السبورة كما كُتبت", "المصحح"],
    boardVsRows: {
      variableCost: "التكلفة المتغيرة",
      totalCost: "التكلفة الإجمالية",
      extraVariable: "التكلفة المتغيرة الإضافية",
      totalWithExtra: "الإجمالي مع المسافة الإضافية",
    },
    assumptionsTitle: "افتراضات هذه الصفحة",
    assumptionsBody:
      "تُقارن مواقع النشاط التجاري على فترة عمل واحدة؛ وتغيير فترة ما يجعل نقطة التقاطع غير معرّفة. وتحتفظ تمرينات المحاضرة بوحدات السبورة ولا تُحوَّل أبدًا إلى الجنيه المصري.",
  },
  nonlinear: {
    eyebrow: "الوحدة 10 · تحليل التكلفة غير الخطية",
    title: "تحليل التكلفة غير الخطية",
    description:
      "المحاضرة 5: دالة تكلفة تكعيبية وسعر سوق والأسئلة التي يطرحها المشروع فعلًا — كم ينتج، وما أدنى سعر يمكن تحمّله، وكم يخسر إذا أنتج بالسعر الخاطئ. عدّل أي معامل وستُعاد حساب كل الإجابات.",
    loadLecture5: "تحميل مثال المحاضرة 5",
    loadLecture5Confirm: "إعادة تحميل مثال المحاضرة 5؟",
    loadLecture5ConfirmBody: "سيؤدي هذا إلى استبدال تعديلاتك على دالة التكلفة بقيم المحاضرة 5.",
    costTitle: "دالة التكلفة",
    costSub: "C(x) = c0 + c1·x + c2·x² + c3·x³ · المجال الممكن x ≥ 0.",
    fields: {
      c0: "c0 — التكلفة الثابتة",
      c1: "c1 — المعامل الخطي",
      c2: "c2 — المعامل التربيعي",
      c3: "c3 — المعامل التكعيبي",
      price: "سعر السوق Cm (للوحدة)",
      priceHint: "الإيراد الحدي = السعر في المنافسة الكاملة.",
      capacity: "حد السعة (أقصى x)",
      shutdownPrice: "سعر اختبار الإغلاق",
      shutdownVolume: "حجم اختبار الإغلاق x",
    },
    answersTitle: "الإجابات",
    answersSub: "كل القيم من المحرك — لا شيء هنا يُكتب يدويًا.",
    optimumLabel: "الحجم الأمثل x*",
    optimumInterior: "نقطة ثابتة داخلية",
    optimumBoundary: "أمثلية حدية",
    optimumNone: "لا يوجد حد أقصى محدود",
    optimumNoneSub: "غير محدود — انظر الملاحظة",
    maxProfitLabel: "أقصى ربح",
    maxProfitSub: (x: string) => `π(${x})`,
    maxProfitNoneSub: "لا يوجد حد أقصى محدود",
    minAvcLabel: "أدنى متوسط تكلفة متغيرة",
    minAvcSub: (x: string) => `عند x = ${x}`,
    minPriceLabel: "أدنى سعر مقبول",
    minPriceSub: "تحت أدنى متوسط تكلفة متغيرة تُغلق المنشأة على المدى القصير",
    lossLabel: (price: string, x: string) => `الخسارة عند سعر ${price}، وعند x = ${x}`,
    lossSub: (revenue: string, cost: string) => `الإيراد ${revenue} − التكلفة ${cost}`,
    breakEvenLabel: "أحجام التعادل",
    breakEvenNone: "لا يوجد في [0, 100]",
    breakEvenSub: (price: string) => `الربح = 0 عند Cm = ${price}`,
    unboundedTitle: "لا يوجد حد أقصى محدود للربح",
    unboundedC3Negative:
      "الربح غير محدود من الأعلى: المعامل التكعيبي c3 < 0، فيؤول π(x) إلى +∞ عندما تؤول x إلى ∞. ولا يوجد حد أقصى محدود للربح دون حد للسعة.",
    unboundedQuadratic:
      "الربح غير محدود من الأعلى: مع c3 = 0 وc2 < 0، ينمو π(x) تربيعيًا. ولا يوجد حد أقصى محدود للربح دون حد للسعة.",
    unboundedLinear:
      "الربح غير محدود من الأعلى: التكلفة الحدية ثابتة وأقل من سعر السوق، فكل وحدة إضافية تضيف ربحًا. ولا يوجد حد أقصى محدود للربح دون حد للسعة.",
    unboundedCapacityHint: "حدّد حدًا للسعة لتقييم الحد الأقصى ضمن نطاق ممكن.",
    capacityNote: (max: string) =>
      `تم تحديد حد سعة ${max} وحدة، فيُقيَّم الحد الأقصى ضمن [0, ${max}] رغم أن الربح غير محدود بدونه.`,
    noMinAvcLinear: "متوسط التكلفة المتغيرة خطي (c3 = 0)، فلا يوجد له حد أدنى داخلي — إنه رتيب في x.",
    noMinAvcNegative: (x: string) =>
      `النقطة الثابتة لمتوسط التكلفة المتغيرة تقع عند x = ${x}، خارج المجال الممكن x ≥ 0 — فمتوسط التكلفة المتغيرة رتيب في النطاق الممكن.`,
    noMinAvcMaximum: "المشتقة الثانية AVC″ = 2c3 < 0، فالنقطة الثابتة لمتوسط التكلفة المتغيرة حد أقصى لا حد أدنى — ولا يوجد حد أدنى داخلي لمتوسط التكلفة المتغيرة.",
    derivationTitle: "الاشتقاق — لماذا x* هو الأمثل",
    derivationSub: "يُطبَّق اختبار المشتقة الثانية على الربح لا على التكلفة.",
    mcIntro: "التكلفة الحدية هي مشتقة دالة التكلفة: MC(x) = C′(x) = c1 + 2c2·x + 3c3·x². ويتعاظم الربح حيث MC = Cm، أي 3c3·x² + 2c2·x + (c1 − Cm) = 0.",
    stationaryMaximum: "← حد أقصى محلي",
    stationaryMinimum: "← حد أدنى محلي",
    stationaryInflection: "← نقطة انقلاب",
    stationaryLine: (x: string, profit: string, pi2: string, verdict: string) =>
      `النقطة الثابتة x = ${x}: الربح π = ${profit}؛ وπ″(x) = ${pi2} (${verdict}).`,
    rejectedRoot: (x: string) => `الجذر x = ${x} مرفوض: يقع خارج المجال الممكن x ≥ 0.`,
    e02Title: "تصحيح تسمية ورقة العمل — النتيجة E-02",
    e02Note: (c2: string) =>
      `تسمّي ورقة «غير الخطية» في المصنف C″(x*) = ${c2} باسم «π″» — لكن تلك الخلية تحسب المشتقة الثانية للتكلفة. واختبار الربح يحتاج π″ = −C″. ويعرض المحرك كليهما بإشارتيهما الصحيحتين: فπ″(x*) سالبة هنا، ومن ثم فإن x* حد أقصى.`,
    minAvcDerivation: (x: string, minAvc: string, totalCost: string) =>
      `أدنى متوسط تكلفة متغيرة: AVC(x) = c1 + c2·x + c3·x²، إذن AVC′(x) = c2 + 2c3·x = 0 عند x = ${x}؛ وAVC″ = 2c3 > 0 يؤكد حدًا أدنى، وأدنى متوسط تكلفة متغيرة = ${minAvc} هو أدنى سعر يمكن للمنشأة قبوله على المدى القصير. والتكلفة الإجمالية عند ذلك الحجم: C(${x}) = ${totalCost}.`,
    costChartTitle: "التكلفة الإجمالية والإيراد والربح",
    costChartSub: "π(x) = R(x) − C(x)؛ وقمة منحنى الربح هي x*.",
    mcChartTitle: "التكاليف الحدية والمتوسطة",
    mcChartSub: "تعبر MC متوسط التكلفة المتغيرة عند حده الأدنى؛ وتنتج المنشأة حيث MC = Cm.",
    xLabel: "الحجم x",
    yLabelCost: "القيمة (وحدات العملة)",
    seriesTotalCost: "التكلفة الإجمالية C(x)",
    seriesRevenue: "الإيراد R(x)",
    seriesProfit: "الربح π(x)",
    seriesMc: "التكلفة الحدية MC",
    seriesAvc: "متوسط التكلفة المتغيرة AVC",
    seriesAtc: "متوسط التكلفة الإجمالية ATC",
    optimumMarker: (x: string, profit: string) => `الأمثل x* = ${x} · الربح ${profit}`,
    minAvcMarker: (x: string, value: string) => `أدنى AVC = ${value} عند x = ${x}`,
    valuesTitle: "قيم الدالة",
    valuesSub: (price: string) => `عند سعر السوق Cm = ${price}.`,
    valuesCaption:
      "فحص صفي (مثال المحاضرة 5): x* = 3، وأقصى ربح 8، وأدنى متوسط تكلفة متغيرة 5 عند x = 2، وC(2) = 20، والخسارة −10 عند سعر 5 وعند x = 2، وحجما التعادل ≈ 1.48 و≈ 4.14.",
    valuesHeaders: ["x", "C(x)", "VC(x)", "MC(x)", "AVC(x)", "ATC(x)", "R(x)", "π(x)"],
    optimumRowLabel: "الأمثل",
  },
  scheduling: {
    eyebrow: "الوحدة 7 · استوديو الجدولة",
    title: "استوديو جدولة المشروع",
    description:
      "بناء المنصة من أ إلى ك، محسوب مباشرة بمحرك المسار الحرج. أضف الأنشطة أو عدّلها أو احذفها، وسيُحدَّث كل جدول ومخطط جانت وعقدة شبكة ورقم بيرت وخطوة ضغط من النموذج نفسه.",
    newActivity: "+ نشاط جديد",
    activitiesTitle: "الأنشطة",
    activitiesSub: (count: number, duration: string) => `${count} أنشطة · ${duration} يوم عمل`,
    activitiesSubInvalid: (count: number) => `${count} أنشطة · جدول غير صالح`,
    activityMeta: (duration: string, preds: string, es: string, ef: string, slack: string) =>
      `${duration} يوم · بعد ${preds} · البدء المبكر ${es} · الانتهاء المبكر ${ef} · الفائض ${slack}`,
    afterNone: "—",
    editorTitleNew: "نشاط جديد",
    editorTitleEdit: (id: string) => `تعديل النشاط ${id}`,
    editorSub: "المدة الحتمية = المدة الطبيعية. وبيانات الضغط اختيارية.",
    emptyEditorTitle: "لم يُختر أي نشاط",
    emptyEditorBody:
      "اختر نشاطًا لتعديله، أو أنشئ نشاطًا جديدًا. والسلف هي الأنشطة التي يجب أن تنتهي قبل بدء هذا النشاط. ويتحقق المحرك من السلف المفقودة والتبعيات الذاتية والدورات والمدد وترتيب بيرت.",
    emptyEditorAction: "إنشاء النشاط الأول",
    fields: {
      id: "معرّف النشاط",
      duration: "المدة (أيام عمل)",
      name: "الاسم",
      description: "الوصف",
      predecessors: "السلف",
      noPredecessors: "لا توجد أنشطة أخرى بعد.",
      optimistic: "المتفائل (To)",
      mostLikely: "الأرجح (Tm)",
      pessimistic: "المتشائم (Tp)",
      crashable: "قابل للضغط (يمكن تقصيره بتكلفة)",
      crashDuration: "مدة الضغط",
      normalCost: "التكلفة الطبيعية (ج.م.)",
      crashCost: "تكلفة الضغط (ج.م.)",
    },
    saveNew: "إضافة النشاط",
    saveEdit: "حفظ التغييرات",
    cancel: "إلغاء",
    cannotSave: "تعذّر الحفظ",
    errIdRequired: "معرّف النشاط مطلوب.",
    errNameRequired: "اسم النشاط مطلوب.",
    errIdExists: (id: string) => `معرّف النشاط "${id}" موجود بالفعل. يجب أن تكون المعرفات فريدة.`,
    errSelfDep: (id: string) => `النشاط "${id}" لا يمكن أن يعتمد على نفسه.`,
    cpmTitle: "نتائج المسار الحرج — بناء أ–ك",
    cpmSub: "الممر الأمامي: البدء المبكر = أكبر انتهاء مبكر للسلف (0 لأنشطة البداية). والممر الخلفي: الانتهاء المتأخر = أصغر بدء متأخر للخلف (مدة المشروع للأنشطة النهائية). والفائض = البدء المتأخر − البدء المبكر.",
    lecture1Title: "صفي — المحاضرة 1: فرع بنك جديد",
    lecture1Source:
      "المحاضرة 1 (Project_Management_Lectures.pdf) — تمرين جانت/شبكة لفرع بنك جديد؛ الصفوف 27–34 في ورقة CPM-PERT بالمصنف.",
    lecture1Note: (duration: string, path: string, b: string, c: string, e: string, f: string) =>
      `المتوقع: المدة ${duration} أسبوعًا؛ والمسار الحرج ${path}؛ والفوائض: b ‏${b}، وc ‏${c}، وe ‏${e}، وf ‏${f}. والمجموع المتتابع 42 أسبوعًا؛ وإجمالي جانت 20 أسبوعًا. ويوضح مخطط الشبكة على السبورة c→g وf→g (الاختلافان D5/D6 في المخطط).`,
    lecture2Title: "صفي — المحاضرة 2: تمرين المسار الحرج",
    lecture2Source:
      "المحاضرة 2 (Project_Management_Lectures.pdf) — تمرين المسار الحرج؛ الصفوف 37–50 في ورقة CPM-PERT بالمصنف. ويذكر عمود «يسبق» في المحاضرة الخلف؛ والسلف هنا هي العكس.",
    lecture2Note: (duration: string, path: string, b: string, e: string, f: string, g: string, h: string, k: string) =>
      `المتوقع: المدة ${duration} أسبوعًا؛ والمسار الحرج ${path}؛ والفوائض: B ‏${b}، وE ‏${e}، وF ‏${f}، وG ‏${g}، وH ‏${h}، وK ‏${k}. ويذكر عمود «يسبق» في المحاضرة الخلف؛ والسلف هنا هي العكس.`,
  },
  gantt: {
    eyebrow: "الوحدة 7 · مخطط جانت",
    title: "مخطط جانت",
    description:
      "تُرسَم الأشرطة مباشرة من حساب المسار الحرج — من البدء المبكر إلى الانتهاء المبكر، مع إظهار الفائض امتدادًا متقطعًا. عدّل مدة أو تبعية في استوديو الجدولة وسيتحرك هذا المخطط معها.",
    viewBuild: "بناء أ–ك",
    viewLecture1: "المحاضرة 1 — البنك",
    lecture1Note: (duration: string, path: string) =>
      `فرع البنك في المحاضرة 1: المجموع المتتابع 42 أسبوعًا، وإجمالي جانت ${duration} أسبوعًا، والمسار الحرج ${path}. ويمتد النشاط c من الأسبوع 4 إلى 13 (بعد b)؛ ويحل مخطط الشبكة على السبورة غموض بداية شريط جانت (الاختلاف D5).`,
    cardTitleBuild: "بناء منصة أ–ك — جانت",
    cardTitleLecture1: "فرع البنك في المحاضرة 1 — جانت",
    cardSub: (duration: string, unit: string, count: number) =>
      `مدة المشروع ${duration} ${unit} · ${count} ${count === 1 ? "مسار حرج" : "مسارات حرجة"}`,
    cardSubInvalid: "الجدول غير صالح",
    selectedTitle: (id: string, name: string) => `النشاط ${id} — ${name}`,
    detailsTitle: "تفاصيل النشاط",
    slackBadge: (slack: string, unit: string) => `الفائض ${slack} ${unit}`,
    durationBadge: (duration: string, unit: string) => `المدة ${duration} ${unit}`,
    esEfBadge: (es: string, ef: string) => `البدء المبكر ${es} · الانتهاء المبكر ${ef}`,
    lsLfBadge: (ls: string, lf: string) => `البدء المتأخر ${ls} · الانتهاء المتأخر ${lf}`,
    predsBadge: (preds: string) => `السلف: ${preds}`,
    summaryTitle: "قراءة المخطط",
    summaryBody:
      "تبدأ الأشرطة عند البدء المبكر (ES) وتنتهي عند الانتهاء المبكر (EF). والشريط الذي يمكن تأخيره دون تأخير المشروع يحمل امتداد فائض متقطعًا حتى الانتهاء المتأخر (LF).",
  },
  network: {
    eyebrow: "الوحدة 7 · مخطط الشبكة والمسار الحرج",
    title: "مخطط الشبكة والمسار الحرج",
    description:
      "تُرتَّب العقد في طبقات حسب العمق الطوبولوجي من نتيجة المسار الحرج نفسها المستخدمة في الاستوديو ومخطط جانت. وتحرير تبعية في الاستوديو يعيد ترتيب هذا المخطط تلقائيًا.",
    viewBuild: "بناء أ–ك",
    viewLecture1: "المحاضرة 1 — البنك",
    viewLecture2: "المحاضرة 2 — المسار الحرج",
    cardTitle: (view: string) => `${view} — مخطط الشبكة`,
    cardSub: (duration: string, unit: string) => `مدة المشروع ${duration} ${unit}`,
    cardSubInvalid: "الجدول غير صالح",
    lecture1Note: (duration: string, path: string) =>
      `المتوقع: المدة ${duration} أسبوعًا؛ والمسار الحرج ${path}. ويوضح مخطط الشبكة على السبورة c→g وf→g، ولهذا يكون فائضا c وf ‏6 و2 (لا 7 و3) — الاختلاف D6.`,
    lecture2Note: (duration: string, path: string) =>
      `المتوقع: المدة ${duration} أسبوعًا؛ والمسار الحرج ${path}. ويذكر عمود «يسبق» في المحاضرة الخلف؛ ويستخدم هذا المخطط العكس (السلف).`,
    structureNote:
      "يُرسَم المخطط في نظام إحداثيات ثابت من اليسار إلى اليمين في كلتا اللغتين: فالزمن واتجاه التبعية لا ينعكسان أبدًا، ويكون السلف دائمًا على يسار خلفه. ويُترجَم النص المحيط فقط.",
  },
  pert: {
    eyebrow: "الوحدة 8 · تحليل بيرت",
    title: "تحليل بيرت",
    description:
      "تقديرات ثلاثية النقاط لبناء أ–ك. والمسار الحرج هو مسار المسار الحرج الحتمي؛ ويضع بيرت توزيعًا عليه. عدّل أي قيمة To / Tm / Tp أدناه وستُعاد حساب المدة المتوقعة والتباين واحتمال الموعد النهائي.",
    buildCardTitle: "بناء أ–ك — التقديرات ثلاثية النقاط",
    buildCardSub: "عدّل To / Tm / Tp في موضعها. وتُحدَّث Te وσ وσ² من المحرك.",
    headers: ["النشاط", "To", "Tm", "Tp", "Te", "σ", "σ²"],
    invalidRow: "يُنتَهك في هذا الصف شرط To ≤ Tm ≤ Tp.",
    probCardTitle: "احتمال الموعد النهائي — بناء أ–ك",
    probCardSub: "المدة المستهدفة هي موعدك النهائي. وتأتي Z والاحتمال من التوزيع الطبيعي التراكمي.",
    targetLabel: "المدة المستهدفة (أيام)",
    targetHint: "موعدك النهائي للبناء.",
    expectedLabel: "المدة المتوقعة",
    pathVarianceLabel: "تباين المسار",
    projectSigmaLabel: "انحراف المشروع المعياري σ",
    probLabel: (target: string, unit: string) => `احتمال (≤ ${target} ${unit})`,
    subCriticalPath: (path: string) => `المسار الحرج ${path}`,
    subPathVariance: "مجموع σ² على المسار الحرج",
    subSigma: "الجذر التربيعي لتباين المسار",
    subZ: (z: string) => `Z = ${z}`,
    interpTitle: "كيف تقرأ هذا الاحتمال",
    interpBody:
      "قراءة مبسطة: وفق الافتراضات المذكورة، هذه تقريبًا فرصة الانتهاء بحلول الموعد المستهدف. ويستخدم التقريب الطبيعي المسار الحرج المحدد فقط؛ والمسارات شبه الحرجة قد تؤخر المشروع أيضًا، فالرقم حدٌّ أعلى وليس ضمانًا.",
    workbookNote: "يتوقع المصنف 73.50 يومًا، وσ ‏2.72، واحتمال (≤75 يومًا) = 70.9% واحتمال (≤70 يومًا) = 9.9%.",
    panelHeaders: ["النشاط", "To", "Tm", "Tp", "Te", "σ", "σ²", "على المسار الحرج"],
    panelCaption: "Te = (To + 4Tm + Tp) / 6 · وσ = (Tp − To) / 6 · وσ² = ((Tp − To) / 6)².",
    ex1Title: "صفي — المحاضرة 3، المثال 1 (أسابيع)",
    ex1Source:
      "المحاضرة 3، المثال 1 (Project_Management_Lectures.pdf) — مسارات بيرت a-f-g-c وa-b-c وd-e-c؛ الصفوف 4–13 في ورقة PERT-L3 بالمصنف.",
    ex1Expected: (path: string, te: string, joint: string, criticalOnly: string) =>
      `المتوقع: المسار الحرج ${path}، وte ‏${te}؛ والاحتمال المشترك للمحاضر (حاصل ضرب احتمالات المسارات) عند 26 أسبوعًا = ${joint}؛ واحتمال المسار الحرج وحده = ${criticalOnly} أيضًا.`,
    ex1Note:
      "الاختلافان D1/D2 (المخطط §3.5): خلية Te في صف f على السبورة تقرأ 12.17 لكن إجمالي مسار السبورة 22.17 يستخدم 6.83 — وتُستخدم 6.83 هنا؛ وخلية σ² في صف d غير واضحة في المسح وتُستخدم 0.11، كما يتطلبه σ_path ‏0.78 على السبورة.",
    ex2Title: "صفي — المحاضرة 3، المثال 2 (أيام)",
    ex2Source:
      "المحاضرة 3، المثال 2 (Project_Management_Lectures.pdf) — شبكة بيرت بأزواج العقد؛ الصفوف 25–45 في ورقة PERT-L3 بالمصنف.",
    ex2Expected: (path: string, te: string) =>
      `المتوقع: المسار الحرج ${path}، وte ‏${te} يومًا. واحتمال (≤20 يومًا) ≈ 98% هو تحقق مشتق — إذ تسأل ورقة التمرين الصفي عن احتمال 20 يومًا لكنها لا تعرض الخطوة الأخيرة.`,
    ex2Note: "يُحسب رقم 98% هنا من تقديرات المحاضرة ثلاثية النقاط نفسها؛ وليس قيمة مكتوبة على السبورة.",
    dTitle: "اختلافا السبورة D1/D2 — مصححان لا مخفيان",
  },
  crashing: {
    eyebrow: "الوحدة 9 · ضغط المدة الاقتصادي",
    title: "ضغط المدة",
    description:
      "اضغط يومًا واحدًا في كل مرة — أرخص نشاط (أو مجموعة أنشطة، عند تعدد المسارات الحرجة) أولًا — وأعد حساب المسار الحرج بعد كل خطوة. ويتوقف الضغط عن تحقيق عائد في اللحظة التي يصبح فيها اليوم التالي أغلى مما يوفّره.",
    buildCardTitle: "بناء أ–ك — ضغط المدة الاقتصادي",
    buildCardSub: "العائد لكل يوم يُوفَّر مدخل يحدده المالك (OD-09). غيّره وسيتحرك الأمثل معه.",
    benefitLabel: "العائد المالي لكل يوم يُوفَّر (ج.م.)",
    benefitHint: "توضيحي — مدخل يحدده المالك (OD-09). لا توجد قيمة موثقة بعد؛ والقيمة الافتراضية 10,000 جنيه/يوم توضيحية.",
    useBenefitLabel:
      "استخدام عائد لكل يوم (ألغِ التحديد لعرض الضغط الفني فقط — فعندها يكون الأمثل الاقتصادي غير مؤكد ولا يُختلق أبدًا)",
    baselineLabel: "مدة الأساس",
    baselineSub: "قبل أي ضغط",
    techMinLabel: "الحد الأدنى الفني",
    techMinSub: (cost: string) => `تكلفة إضافية ${cost}`,
    econOptLabel: "الأمثل الاقتصادي",
    econOptSub: (step: string, net: string) => `توقف بعد الخطوة ${step} · صافٍ ${net}`,
    econOptUnconfirmed: "غير مؤكد",
    econOptUnconfirmedSub: "لم يُقدَّم عائد لكل يوم",
    netAtMinLabel: "صافي العائد عند الحد الأدنى",
    netAtMinSub: (duration: string, steps: string) => `عند ${duration} يومًا، في ${steps} خطوات`,
    stopTitle: "توصية التوقف",
    stopNoBenefit: (min: string, cost: string) =>
      `لم يُقدَّم عائد مالي لكل يوم يُوفَّر، فلا يمكن تأكيد أي أمثل اقتصادي. والحد الأدنى الفني هو ${min} يومًا بتكلفة إضافية +${cost}. قدّم عائدًا موثقًا لكل يوم لإيجاد الأمثل الاقتصادي.`,
    stopNeverPays: (benefit: string, baseline: string) =>
      `الضغط لا يحقق عائدًا أبدًا عند ${benefit} لكل يوم يُوفَّر: فكل خطوة ليوم واحد تكلف أكثر مما توفر. لا تضغط؛ واحتفظ بمدة الأساس ${baseline} يومًا.`,
    stopAllToMin: (min: string, benefit: string, net: string) =>
      `اضغط حتى الحد الأدنى الفني البالغ ${min} يومًا: فكل خطوة حتى الحد الأدنى ما زالت تحقق عائدًا عند ${benefit} لكل يوم يُوفَّر (صافٍ +${net}).`,
    stopAfterStep: (step: string, duration: string, net: string, nextIds: string, benefit: string, min: string, cost: string) =>
      `توقف بعد الخطوة ${step} عند ${duration} يومًا (صافٍ +${net}). فالخطوة التالية (ضغط ${nextIds}) تكلف أكثر من ${benefit} التي توفرها لكل يوم. والحد الأدنى الفني البالغ ${min} يومًا يكلف +${cost} وليس الأمثل الاقتصادي.`,
    crashAnywayTitle: "الضغط رغم ذلك — الخسارة مذكورة قبل قبولها",
    crashAnywayBody: (loss: string, optNet: string, optDuration: string, minNet: string, minDuration: string) =>
      `الضغط بعد الأمثل الاقتصادي حتى الحد الأدنى الفني البالغ ${minDuration} يومًا يُضيّع ${loss} من صافي العائد (ينخفض الصافي من ${optNet} عند ${optDuration} يومًا إلى ${minNet} عند ${minDuration} يومًا). افعل ذلك فقط إذا كان الانتهاء المبكر يستحق تلك الخسارة لأسباب خارج هذا الحساب.`,
    chartX: "خطوة الضغط (الأيام المضغوطة)",
    chartY: "ج.م.",
    seriesNet: "صافي العائد التراكمي",
    seriesCost: "التكلفة التراكمية",
    seriesBenefit: "العائد التراكمي",
    chartCaption:
      "صافي العائد التراكمي مقابل الأيام المضغوطة. والقمة هي الأمثل الاقتصادي؛ وينخفض المنحنى بعدها. وتُرسَم التكلفة والعائد جنبًا إلى جنب ليُفسَّر الشكل لا ليُعرَض فقط.",
    optimumMarker: (step: string, duration: string) => `الأمثل الاقتصادي: الخطوة ${step} · ${duration} يومًا`,
    stepsLabel: "تصفح المحاكاة خطوة بخطوة",
    stepsHint: (shown: string, total: string) => `أظهر الخطوات 1–${shown} من ${total}. اترك الحقل فارغًا لعرض كل الخطوات.`,
    showAll: "عرض كل الخطوات",
    jumpToOptimum: "الانتقال إلى الأمثل الاقتصادي",
    tableHeaders: ["الخطوة", "المضغوط", "المدة بعدها", "تكلفة الخطوة", "التكلفة التراكمية", "العائد", "الصافي / خطوة", "الصافي التراكمي"],
    tableCaption:
      "تضغط كل خطوة يومًا واحدًا من كل مسار حرج حالي بأقل تكلفة ممكنة، ثم تعيد حساب المسار الحرج. والميل = (تكلفة الضغط − التكلفة الطبيعية) / (المدة الطبيعية − مدة الضغط).",
    workbookRef: (c5: string, c10: string, benefit: string, minCost: string) =>
      `مرجع المصنف: ضغط 5 أيام ${c5} ← 67 يومًا؛ وضغط 10 أيام ${c10} ← 62 يومًا (الأمثل عند ${benefit}/يوم)؛ والحد الأدنى 55 يومًا بتكلفة ${minCost}. والأنشطة C وF وH غير قابلة للضغط (لا توجد بيانات ضغط معرّفة لها).`,
    lecture4Title: "صفي — المحاضرة 4: ضغط المدة الاقتصادي",
    lecture4Source:
      "المحاضرة 4 (Project_Management_Lectures.pdf) — ضغط المدة الاقتصادي؛ الصفوف 18–26 في ورقة الضغط بالمصنف. والعائد 1,000 دولار/يوم.",
    l4BaselineLabel: "الأساس",
    l4BaselineSub: "المساران a–b–f ‏18 يومًا · وc–d–e–f ‏20 يومًا (حرج)",
    l4EconLabel: "نقطة توقف المحاضرة / الاقتصادية",
    l4EconSub: (net: string, benefit: string) => `صافٍ +${net} · عائد ${benefit}`,
    l4TechLabel: "الحد الأدنى الفني",
    l4TechSub: (cost: string) => `صافٍ +1,000 دولار · تكلفة +${cost}`,
    l4StopLabel: "قاعدة التوقف",
    l4StopSub: "ضغط b+e يكلف 1,100 دولار/يوم > عائد 1,000 دولار — توقف",
    e01Title: "إجابتان مختلفتان — لا تخلط بينهما (النتيجة E-01)",
    e01Body:
      "17 يومًا هي نقطة توقف المحاضرة / النقطة الاقتصادية (صافٍ +1,300 دولار): فبعد الخطوة 3 يصبح المساران حرجين، وأرخص ضغط مشترك (b+e) يكلف 1,100 دولار/يوم، أي أكثر من عائد 1,000 دولار/يوم. أما الحد الأدنى الفني فهو 15 يومًا (صافٍ +1,000 دولار): فالمتابعة بـ b+e ← 16 يومًا، ثم b+d ← 15 يومًا. ولا يمكن تقليص المزيد — فمسار a–b–f له حد أدنى 6+8+1 = 15 (فأ لا يمكن ضغطه، وب عند حدها 8 أيام، وف عند حدها يوم واحد). ويبقى الأمثل الاقتصادي 17 يومًا لأن +1,300 دولار > +1,000 دولار. وتسمّي ورقة العمل 17 يومًا «المدة الدنيا»؛ وهذه التسمية تصف نقطة توقف المحاضرة لا الحد الأدنى الفني.",
    l4TableCaption:
      "المحاكاة الكاملة عند عائد 1,000 دولار/يوم. والخطوات 1–3 هي تسلسل المحاضرة (20←19←18←17)؛ والخطوتان 4–5 تواصلان إلى الحد الأدنى الفني (16←15).",
    l4EngineCheck: (step: string, duration: string, net: string, min: string, cost: string) =>
      `فحص المحرك: الأمثل الاقتصادي عند الخطوة ${step} (${duration} يومًا، صافٍ +${net})؛ والحد الأدنى الفني ${min} يومًا بتكلفة +${cost}. ولا يمكن ضغط النشاط أ (6 ← 6 أيام؛ وتكلفة يومه مشطوبة على السبورة).`,
    e05Title: "السبورة تعطي الميول فقط — النتيجة E-05",
    e05Body:
      "تعطي السبورة ميول الضغط فقط (b ‏500، وc ‏300، وd ‏700، وe ‏600، وf ‏800 دولار/يوم)؛ والتكاليف الطبيعية وتكاليف الضغط المطلقة ليست على السبورة — ويمثلها المحرك بتكلفة طبيعية 0 دولار / وتكلفة ضغط تساوي الميل×الأيام الموفرة، فتتطابق الميول تمامًا.",
    slopesTitle: "ميول الضغط (صفي)",
    slopesHeaders: ["النشاط", "الطبيعي ← المضغوط", "الميل (دولار/يوم)"],
    durationAfter: (d: string) => `${d} يومًا`,
  },
};
