/**
 * `riskReport` dictionary namespace — Risk Analysis and Final Report
 * screens (app/risk/page.tsx, app/report/page.tsx) plus the labels
 * `buildReportSnapshot` (lib/report.ts) embeds in the frozen snapshot.
 *
 * NOTES
 * - Risk titles, owners, mitigations and triggers are study data (the
 *   user can edit them, and new risks can be added), so they are shown
 *   as stored and are NOT translated. The same applies to scenario
 *   names and to market-source titles/publishers/facts in Appendix B.
 * - Validation-gate names/descriptions are fixed baseline content, so
 *   they are translated here by gate id, with a fallback to the stored
 *   value for any gate id this dictionary does not know.
 * - Engine-generated sentences (crashing stop recommendation, PERT
 *   notes, validation messages) stay English: the engines are
 *   read-only for the redesign.
 * - All formulas, identifiers (R-01, G-1, A-04, S1–S8) and currency
 *   codes stay LTR — wrap them in <Ltr>/<Formula> at the call site.
 */
export const riskReportEn = {
  risk: {
    eyebrow: "Module 9 · Risk Analysis",
    title: "Risk Analysis",
    description:
      "Risk register, scored P × I. Click a matrix cell to filter the register to the risks in that cell. Every high risk needs an owner and a mitigation before the Final Report can be marked ready.",
    addRisk: "Add risk",
    closeAddForm: "Close add-risk form",
    kpiTotal: "Risks in register",
    kpiTotalSub: "Sorted by score, highest first",
    kpiHigh: "High (15–25)",
    kpiHighSub: "Require owner + mitigation",
    kpiMedium: "Medium (8–12)",
    kpiMediumSub: "Monitored, owner assigned",
    kpiLow: "Low (1–6)",
    /** "Average score 9.4" */
    kpiLowSub: (average: string) => `Average score ${average}`,
    gateTitlePassed: "Report-readiness gate — passed",
    gateSubtitlePassed:
      "Every high risk has an owner and a mitigation. The risk section of the Final Report can be declared ready.",
    gateTitleBlocked: "Report-readiness gate — blocked",
    gateSubtitleBlocked:
      "The Final Report cannot be declared ready while a high risk is unowned or unmitigated.",
    gatePassedTitle: "Gate passed — all high risks are owned and mitigated.",
    gatePassedBody:
      "Every risk scoring 15 or above has a named owner and a written mitigation. The risk section of the Final Report can be declared ready.",
    gateBlockedTitle: "Gate blocked — high risks without an owner or a mitigation.",
    gateBlockedBody:
      "Add the missing owner and mitigation in the register below to clear this gate.",
    /** "(no owner)" / "(no mitigation)" markers after a risk title. */
    missingOwner: "(no owner)",
    missingMitigation: "(no mitigation)",
    matrixTitle: "Risk matrix (5 × 5)",
    matrixSubtitle:
      "Rows = probability, columns = impact. Cell colour follows the band of P × I. Click a cell to filter.",
    matrixAria: "Risk matrix — click a cell to filter the register",
    /** "Bands: Low 1–6, Medium 8–12, High 15–25. Scores 7, 13 and 14 cannot occur …" */
    bandsNote:
      "Bands: Low 1–6, Medium 8–12, High 15–25. Scores 7, 13 and 14 cannot occur as P × I products, so no score falls between bands — the classification is complete and non-overlapping.",
    legendLow: "Low (1–6)",
    legendMedium: "Medium (8–12)",
    legendHigh: "High (15–25)",
    /** "Filter: P4 × I5 — 2 risks" */
    filterBadge: (p: number, i: number, count: number) =>
      `Filter: P${p} × I${i} — ${count} risk${count === 1 ? "" : "s"}`,
    clearFilter: "Clear filter",
    /** Cell tooltip / aria: "Probability 4, impact 5: 2 risks, High band — click to filter" */
    cellLabel: (p: number, i: number, count: number, band: string) =>
      `Probability ${p}, impact ${i}: ${count} risk${count === 1 ? "" : "s"}, ${band} band — click to filter`,
    /** Cell title: "P4 × I5 = 20 (High) — 2 risks" */
    cellTitle: (p: number, i: number, count: number, band: string) =>
      `P${p} × I${i} = ${p * i} (${band}) — ${count} risk${count === 1 ? "" : "s"}`,
    bandLow: "Low",
    bandMedium: "Medium",
    bandHigh: "High",
    registerTitle: "Risk register",
    registerSubtitle:
      "Edit probability, impact, owner, mitigation and trigger in place. Scores and bands recompute immediately.",
    registerEmpty: "No risks in this cell.",
    registerEmptyHint: "Clear the matrix filter to see the full register.",
    colId: "ID",
    colRisk: "Risk",
    colCategory: "Cat.",
    colProbability: "P",
    colImpact: "I",
    colScore: "Score",
    colOwner: "Owner",
    colMitigation: "Mitigation",
    colTrigger: "Trigger",
    colActions: "Actions",
    needsOwnerMitigation: "needs owner + mitigation",
    needsOwner: "needs owner",
    needsMitigation: "needs mitigation",
    categoryMarket: "Market",
    categoryOperational: "Operational",
    categoryFinancial: "Financial",
    categoryTechnical: "Technical",
    delete: "Delete",
    deleteConfirm: "Confirm delete?",
    deleteYes: "Yes, delete",
    deleteCancel: "Cancel",
    titleAria: (id: string) => `Title of risk ${id}`,
    categoryAria: (id: string) => `Category of risk ${id}`,
    probabilityAria: (id: string) => `Probability of risk ${id}, 1 to 5`,
    impactAria: (id: string) => `Impact of risk ${id}, 1 to 5`,
    ownerAria: (id: string) => `Owner of risk ${id}`,
    mitigationAria: (id: string) => `Mitigation of risk ${id}`,
    triggerAria: (id: string) => `Monitoring trigger of risk ${id}`,
    /** "Add a risk — next id R-09" */
    addTitle: (id: string) => `Add a risk — next id ${id}`,
    addSubtitle:
      "The id is assigned automatically. Probability and impact are 1–5; the score and band are derived.",
    fieldDescription: "Risk description",
    fieldCategory: "Category",
    fieldProbability: "Probability (1–5)",
    fieldImpact: "Impact (1–5)",
    fieldOwner: "Owner",
    fieldOwnerHint: "Required for high risks (score 15–25).",
    fieldTrigger: "Monitoring trigger",
    fieldMitigation: "Mitigation",
    fieldMitigationHint: "Required for high risks (score 15–25).",
    placeholderDescription: "e.g. Enrolment below 150/mo in Year 1",
    placeholderOwner: "e.g. Owner",
    placeholderTrigger: "e.g. Monthly enrolment review vs 103 break-even",
    placeholderMitigation:
      "e.g. Pre-launch waitlist + paid pilot cohort before full content spend",
    addErrorTitle: "Cannot add risk",
    addErrorEmptyTitle: "Give the risk a short description before adding it.",
    /** "A risk with id R-09 already exists." */
    addErrorDuplicate: (id: string) => `A risk with id ${id} already exists.`,
    /** "Add risk R-09" */
    addButton: (id: string) => `Add risk ${id}`,
    cancel: "Cancel",
  },
  report: {
    eyebrow: "Module 9 · Final Feasibility Report",
    title: "Final Feasibility Report",
    description:
      "A frozen snapshot of the current study. Figures are computed from the live assumption store at the moment this page renders — export the PDF to freeze them in a document.",
    exportJson: "Export study (JSON)",
    exportPdf: "Export PDF (print)",
    languageTitle: "Report language",
    languageHint:
      "Choose the language of this report. Switching the language switches the whole app — the report, its tables and the printed PDF all follow the language selected here.",
    languageArabic: "العربية — Arabic report",
    languageEnglish: "English — English report",
    languageNote:
      "The PDF prints in the language selected here. Arabic prints right-to-left with connected letters; English prints left-to-right.",
    gatesTitle: "Validation gates — control the DRAFT indication",
    gatesSubtitle:
      "The DRAFT indication clears only when all five gates are passed or explicitly accepted by the owner. Accepting a gate is an owner decision, recorded here.",
    gatePending: "Pending",
    gatePassed: "Passed",
    gateAccepted: "Accepted by owner",
    /** "DRAFT — 3 of 5 validation gates still pending." */
    draftCalloutTitle: (pending: number, total: number) =>
      `DRAFT — ${pending} of ${total} validation gates still pending.`,
    draftCalloutBody:
      "The report below carries the DRAFT — ASSUMPTIONS UNVALIDATED indication. It clears only when every gate is passed or accepted.",
    completeCalloutTitle: "Validation gates complete — the DRAFT indication is cleared.",
    completeCalloutBody:
      "All five gates are passed or accepted by the owner. This does not prove commercial success: the recommendation remains conditional on the assumptions listed in the appendix.",
    gateStatusAria: (id: string, name: string) => `Status of validation gate ${id} ${name}`,
    gateNames: {
      "G-1": {
        name: "Instructor quotations",
        description: "Written instructor rates confirming the instructor share per enrolment.",
      },
      "G-2": {
        name: "Payment-fee confirmation",
        description: "Written confirmation of the payment-processing fee from the payment provider.",
      },
      "G-3": {
        name: "Priced content plan",
        description: "A priced plan for content production, hosting and fixed operating cost.",
      },
      "G-4": {
        name: "Demand experiment",
        description: "A small paid pilot that tests whether the Year-1 enrolment assumption holds.",
      },
      "G-5": {
        name: "Legal and tax review",
        description: "Legal and tax review of the business model, contracts and the hosted LMS.",
      },
    },
    tocTitle: "Contents",
    tocHint: "Jump to a section of the report.",
    tocSections: [
      "Executive summary",
      "Business concept",
      "Market findings",
      "Technical & operational analysis",
      "Financial model",
      "Scenario comparison",
      "Location analysis",
      "Project schedule — CPM, PERT, crashing",
      "Nonlinear cost analysis (Lecture 5)",
      "Risk analysis",
      "Final recommendation",
      "Appendix A · Assumption register",
      "Appendix B · Sources & references",
      "Appendix C · Validation status",
    ],
    printHeaderTitle: "SMART ACADEMY — FEASIBILITY STUDY REPORT · Blueprint v1.1",
    /** "Snapshot: Base scenario · Generated 5 Dec 2026 · Figures frozen at export" */
    printHeaderSub: (scenario: string, generated: string) =>
      `Snapshot: ${scenario} scenario · Generated ${generated} · Figures frozen at export`,
    /** "Snapshot: Base scenario · Generated 5 Dec 2026 · Study last updated 5 Dec 2026 · Figures frozen at export" */
    coverMeta: (scenario: string, generated: string, updated: string) =>
      `Snapshot: ${scenario} scenario · Generated ${generated} · Study last updated ${updated} · Figures frozen at export`,
    draftBannerTitle: "DRAFT — ASSUMPTIONS UNVALIDATED",
    /** "This report is a draft. 3 of 5 validation gates are still pending; …" */
    draftBannerBody: (pending: number, total: number) =>
      `This report is a draft. ${pending} of ${total} validation gates are still pending; no investment decision should be taken until they pass or are explicitly accepted by the owner. The recommendation below is conditional, not proven commercial success.`,
    gatesCompleteBannerTitle: "Validation gates complete — DRAFT indication cleared.",
    gatesCompleteBannerBody:
      "All five gates passed or were accepted by the owner. The recommendation remains conditional on the assumptions in the appendix.",
    /** "Recommendation: CONDITIONALLY FEASIBLE" */
    recommendationBadge: (verdict: string) => `Recommendation: ${verdict}`,
    verdict: "CONDITIONALLY FEASIBLE",
    riskGateBadgePassed: "Risk gate: all high risks owned + mitigated",
    riskGateBadgeBlocked: "Risk gate: high risks incomplete",
    /** Cover lead paragraph. */
    coverLead: (scenario: string, be: string, investment: string, payback: string, profit: string) =>
      `On the ${scenario} assumptions the business breaks even at ${be}, recovers the ${investment} business investment in ${payback}, and earns ${profit} operating profit in Year 1 (pre-tax, pre-depreciation). The business case stands or falls on enrolment — which is precisely what the demand experiment (Gate G-4) exists to test.`,
    /** "148 paid enrolments per month" / "no break-even volume (see § Financial model)" */
    coverBeDefined: (threshold: string) => `${threshold} paid enrolments per month`,
    coverBeUndefined: "no break-even volume (see § Financial model)",
    kpiInvestment: "Business investment I₀",
    kpiInvestmentSub: "Platform budget kept separate",
    kpiBreakEven: "Break-even (operational)",
    /** "Continuous 147.92" */
    kpiBreakEvenSub: (continuous: string) => `Continuous ${continuous}`,
    kpiPayback: "Payback period",
    kpiPaybackSub: "Formula-driven, monthly cash flow",
    kpiYear1Profit: "Year-1 operating profit",
    kpiYear1ProfitSub: (scenario: string) => `${scenario} scenario`,
    section1Title: "1 · Executive summary",
    section1Body:
      "Smart Academy is a proposed Egyptian online-education business. This report evaluates whether launching and operating it is financially, commercially, technically and operationally viable, using the live assumption store of the Feasibility Study Platform. Every figure in this report was computed from the assumptions listed in the appendix — change an assumption and the report changes with it.",
    findingMarket: "Market",
    findingMarketValue:
      "Large and growing; estimates range USD 309m–1,182m by definition — the range is shown, never a single picked number",
    findingTechnical: "Technical",
    findingTechnicalValue: "Feasible; commodity stack; calculation correctness is the risk",
    findingOperational: "Operational",
    findingOperationalValue: "Feasible at a small core team with contracted instructors",
    findingFinancial: "Financial",
    /** "Break-even 148 paid enrolments/mo; Year-1 operating profit EGP 2,117,400 (Base)" */
    findingFinancialValue: (be: string, profit: string, scenario: string) =>
      `Break-even ${be} paid enrolments/mo; Year-1 operating profit ${profit} (${scenario})`,
    findingFinancialValueNone: "No break-even volume — contribution is not positive",
    findingSchedule: "Schedule",
    /** "Build 72 working days; 70.9% chance within 75 days" */
    findingScheduleValue: (days: string, probability: string) =>
      `Build ${days} working days; ${probability} chance within 75 days`,
    findingScheduleValueNone: "Schedule invalid — see § Schedule",
    findingSchedulePertNone: "PERT unavailable",
    findingRisks: "Risks",
    /** "2 High, 3 Medium, 3 Low — all high risks owned and mitigated" */
    findingRisksValue: (high: number, medium: number, low: number, complete: boolean) =>
      `${high} High, ${medium} Medium, ${low} Low — ${complete ? "all high risks owned and mitigated" : "high-risk gate NOT passed"}`,
    colFinding: "Finding",
    colResult: "Result",
    section2Title: "2 · Business concept",
    section2Body:
      "Smart Academy proposes online educational courses for the Egyptian market, with an optional blended physical centre (evaluated separately in § Location — the online-only business never inherits the optional centre's costs). Revenue is course fees per paid enrolment; costs are instructor shares, support and materials, a payment-processing fee linked to price, and fixed monthly operating costs. The business launches on an existing hosted LMS — the subscription sits inside fixed cost, so no LMS capital expenditure is included. If a custom LMS were required, it would be a separate capital line, not silently folded into the platform budget.",
    /** "The feasibility platform itself — this application — is a separate product with its own budget of EGP 420,000. …" */
    section2Body2: (budget: string) =>
      `The feasibility platform itself — this application — is a separate product with its own budget of ${budget}. Its cost is excluded from every business ROI and payback figure in this report.`,
    section3Title: "3 · Market findings",
    /** "Market size estimates differ by definition …, so the report shows the range across sources S5–S7: USD 309m–1,182m. … The Year-1 assumption of 220 paid enrolments per month is an illustrative assumption (A-04, confidence Low) …" */
    section3Body: (enrolments: string) =>
      `Market size estimates differ by definition (online education only, broader EdTech, smart learning), so the report shows the range across sources S5–S7: USD 309m–1,182m. Demand is modelled bottom-up: addressable target population → reachable share → conversion rate → expected paid enrolments. The Year-1 assumption of ${enrolments} paid enrolments per month is an illustrative assumption (A-04, confidence Low), not a derived result — it is validated only by the demand experiment (Gate G-4). No competitor revenue, prices or enrolment statistics are fabricated anywhere in this study; the source register is in § Sources.`,
    section3Facts:
      "Sourced facts: 28.9m pre-university students 2024/25 (CAPMAS, S1); 74.6% internet users in 2024 (World Bank, S3); 113.19m mobile lines and 84.24m active mobile internet users (CAPMAS, S4).",
    section4Title: "4 · Technical & operational analysis",
    section4Body:
      "The technical stack is commodity (hosted LMS, recording studio, standard hosting) and feasible. The operating model is a small core team plus contracted instructors; personnel cost is the staff-salaries line inside fixed cost. Course production, instructor onboarding, student onboarding, support escalation and payment administration / refunds are specified as workflows with a responsible role and a failure point each in the Technical & Ops module.",
    colFixedComponent: "Fixed-cost component",
    colEgpPerMonth: "EGP / month",
    fixedStaff: "Staff salaries",
    fixedHosting: "Hosting + LMS licences",
    fixedMarketing: "Marketing",
    fixedAdmin: "Administrative",
    fixedOther: "Other fixed",
    fixedTotal: "Total fixed cost F",
    fixedCaption: "Fixed-cost split — an illustrative split of the approved monthly total (A-03).",
    section5Title: "5 · Financial model",
    kpiPrice: "Course price",
    kpiPriceSub: "per paid enrolment",
    kpiVariableCost: "Variable cost / enrolment",
    /** "incl. fee EGP 30.00" */
    kpiVariableCostSub: (fee: string) => `incl. fee ${fee}`,
    kpiContribution: "Contribution / enrolment",
    /** "Margin 74.0%" */
    kpiContributionSub: (margin: string) => `Margin ${margin}`,
    kpiMonthlyProfit: "Monthly profit (Year-1 vol.)",
    /** "at 220 enrolments/mo" */
    kpiMonthlyProfitSub: (enrolments: string) => `at ${enrolments} enrolments/mo`,
    formulaVariableCost: "Variable cost per enrolment: v = instructor share + support + fee % × price",
    formulaVariableCostSub: (share: string, support: string, feePct: string, price: string) =>
      `${share} + ${support} + ${feePct} × ${price}`,
    /** "EGP 260.00 per enrolment (fee follows price dynamically)" */
    formulaVariableCostResult: (cost: string) => `${cost} per enrolment (fee follows price dynamically)`,
    formulaBreakEven: "Break-even: BEP = F / (price − v)",
    /** "EGP 54,000 / (EGP 1,000 − EGP 260.00) = 72.97" */
    formulaBreakEvenSub: (fixed: string, price: string, variable: string, continuous: string) =>
      `${fixed} / (${price} − ${variable}) = ${continuous}`,
    formulaBreakEvenSubNone: "Contribution is not positive — no break-even volume exists.",
    /** "148 paid enrolments/month (operational threshold); break-even revenue EGP 148,000" */
    formulaBreakEvenResult: (threshold: string, revenue: string) =>
      `${threshold} paid enrolments/month (operational threshold); break-even revenue ${revenue}`,
    formulaBreakEvenResultNone: "Undefined",
    formulaRoi: "Simple net ROI (3-year): (3-yr operating profit − I₀) / I₀",
    formulaRoiSub: (profit: string, investment: string) => `(${profit} − ${investment}) / ${investment}`,
    /** "864.8% net ROI · gross ratio 964.8% (shown separately, never quoted as ROI)" */
    formulaRoiResult: (netRoi: string, gross: string) =>
      `${netRoi} net ROI · gross ratio ${gross} (shown separately, never quoted as ROI)`,
    formulaRoiNote: "Operating profit is pre-tax, pre-depreciation — it is never labelled “net profit”.",
    colYear: "Year",
    colEnrolmentsPerMonth: "Enrolments / mo",
    colRevenue: "Revenue",
    colTotalCost: "Total cost",
    colOperatingProfit: "Operating profit",
    colCumulativeProfit: "Cumulative profit",
    rowYear1: "Year 1",
    rowYear2: "Year 2",
    rowYear3: "Year 3",
    row3YearTotal: "3-year total",
    yearlyCaption:
      "Yearly summary aggregated from the 36-month cash flow (single source of truth). Year-1 unit cost at Year-1 volume: unit cost is shown as “—” at zero volume, never as Infinity.",
    /** "Payback: 7.45 months — Month 0 is the EGP 825,000 outflow; … Sensitivity: a +10% price move changes Year-1 operating profit by EGP 307,296 (the payment fee follows the price, so the variable cost moves with it)." */
    paybackParagraph: (payback: string, investment: string, delta: string) =>
      `Payback: ${payback} — Month 0 is the ${investment} outflow; the payback month is the first month whose cumulative cash turns non-negative, interpolated within that month. Sensitivity: a +10% price move changes Year-1 operating profit by ${delta} (the payment fee follows the price, so the variable cost moves with it).`,
    paybackNotRecovered: "Not recovered within 36 months",
    /** "7.45 months" */
    paybackMonths: (months: string) => `${months} months`,
    /** "148 / mo" */
    perMonthShort: (value: string) => `${value} / mo`,
    /** "7.4 mo" */
    monthsShort: (value: string) => `${value} mo`,
    /** "62 d" */
    daysShort: (value: string) => `${value} d`,
    colInvestment: "Business investment I₀",
    colEgp: "EGP",
    colNote: "Note",
    colValue: "Value",
    rowSubtotal: "Subtotal",
    rowContingency: "Contingency — 10% of subtotal",
    rowContingencyNote: "A true 10%",
    rowInvestmentTotal: "Total business investment I₀",
    /** "Feasibility-platform build budget: EGP 420,000 (development EGP 300,000, …) — separate from the business investment and excluded from every ROI and payback figure above." */
    platformBudgetParagraph: (total: string, parts: string) =>
      `Feasibility-platform build budget: ${total} (${parts}) — separate from the business investment and excluded from every ROI and payback figure above.`,
    section6Title: "6 · Scenario comparison",
    colScenario: "Scenario",
    colPrice: "Price",
    colVariableCost: "Variable cost",
    colFixedPerMonth: "Fixed / mo",
    colY1Enrolments: "Y1 enrol. / mo",
    colY1Profit: "Y1 profit",
    col3yrProfit: "3-yr profit",
    colPayback: "Payback",
    colNetRoi3yr: "Net ROI 3-yr",
    colBreakEven: "Break-even",
    scenarioCaption:
      "Each scenario is a complete, independent assumption set. Editing one never modifies the others. Payback is formula-driven from the monthly cash flow in all three years.",
    /** "The difference between the Conservative and Base outcomes is enrolment — roughly 120 vs 220 paid enrolments per month in Year 1 — which is precisely what the demand experiment (Gate G-4) exists to test." */
    scenarioParagraph: (conservative: string, base: string) =>
      `The difference between the Conservative and Base outcomes is enrolment — roughly ${conservative} vs ${base} paid enrolments per month in Year 1 — which is precisely what the demand experiment (Gate G-4) exists to test.`,
    section7Title: "7 · Location analysis",
    locationIntro:
      "Optional physical centre (12 months, EGP). The online-only business does not inherit these costs; the hybrid option is explicit.",
    colSetup: "Setup (one-off)",
    colRent: "Rent / month",
    colSecurity: "Security / month",
    colOperating: "Operating / month",
    colTransport: "Transport / month",
    colMonthlyTotal: "Monthly total",
    colPeriodTotal: "Period total (12 mo)",
    /** "Difference: EGP 216,000 in favour of Site B. Transport-volume crossover: …" */
    locationDifference: (difference: string, cheaper: string, crossoverNote: string) =>
      `Difference: ${difference} in favour of ${cheaper}. ${crossoverNote}`,
    classroomHeading: "Lecture 6 classroom site selection (USD)",
    classroomFixed: "Fixed (setup + rent + security)",
    classroomVariable: "Variable transport",
    classroomTotal: "Total cost",
    /** "Lowest cost: Site B — saves $12,000 at 50,000 m³. Crossover: 17,473 m³ (17,080 m³ with the lecturer's rounded coefficients 6.9 vs 4.9). The board wrote …" */
    classroomParagraph: (cheaper: string, difference: string, crossover: string, rounded: string, boardNote: string) =>
      `Lowest cost: ${cheaper} — saves ${difference} at 50,000 m³. Crossover: ${crossover} ${rounded}${boardNote}`,
    /** "(17,080 m³ with the lecturer's rounded coefficients 6.9 vs 4.9). " */
    classroomRounded: (rounded: string) => `(${rounded} with the lecturer's rounded coefficients 6.9 vs 4.9). `,
    classroomCrossoverNone: "none",
    taxiHeading: "Lecture 6 taxi operating cost (LE)",
    taxiFixed: "Fixed cost / year",
    taxiComponentRate: "Per-km rate (components sum)",
    taxiBoardRate: "Per-km rate (board, truncated)",
    taxiVariable: "Variable cost at 50,000 km",
    taxiTotal: "Total at 50,000 km (corrected)",
    taxiTotalExtra: "Total with extra 2,000 km (corrected)",
    taxiCostPerKm: "Cost / km (normal)",
    taxiCostPerKmExtra: "Cost / km (with extra distance)",
    taxiDiscrepancyTitle: "Board arithmetic — discrepancy D4 (shown, never silently fixed).",
    locationUnavailableTitle: "Location comparison unavailable.",
    locationUnavailableBody:
      "Two business sites and two classroom sites are required; the study currently has fewer. Restore the baseline to see this section.",
    section8Title: "8 · Project schedule — CPM, PERT, crashing",
    scheduleInvalidTitle: "The activity set is invalid — no schedule can be computed.",
    /** "Platform build: 72 working days. Critical paths: A–B–D–E–G–I–J–K. The backward pass uses LF = minimum LS of successors (the v1.1 fix)." */
    scheduleIntro: (days: string, paths: string, plural: boolean) =>
      `Platform build: ${days} working days. Critical path${plural ? "s" : ""}: ${paths}. The backward pass uses LF = minimum LS of successors (the v1.1 fix).`,
    colActivity: "Activity",
    colSlack: "Slack (days)",
    colCritical: "Critical?",
    criticalYes: "Yes",
    criticalNo: "No",
    pertHeading: "PERT",
    /** "Expected duration 73.50 days (critical path A–B–D–E–G–I–J–K), path variance 7.42, σ = 2.72. Z at 75 days = 0.55; probability of finishing by 75 days = 70.9%." */
    pertBody: (expected: string, path: string, variance: string, sigma: string, z: string, probability: string, warning: string) =>
      `Expected duration ${expected} days (critical path ${path}), path variance ${variance}, σ = ${sigma}. Z at 75 days = ${z}; probability of finishing by 75 days = ${probability}.${warning}`,
    crashingHeading: "Economic time crashing",
    /** Full crashing paragraph; benefitPerDay, minimum days, extra cost, net-at-minimum, optimum sentence, stop recommendation. */
    crashingBody: (benefitPerDay: string, minimumDays: string, extraCost: string, netAtMinimum: string, optimum: string, stop: string) =>
      `Benefit per day saved: ${benefitPerDay} / day (illustrative, owner-set — OD-09). Technical minimum: ${minimumDays} days at +${extraCost} additional cost${netAtMinimum}. ${optimum} ${stop}`,
    /** " (net −EGP 11,000)" */
    crashingNetAtMinimum: (net: string) => ` (net ${net})`,
    /** "Economic optimum: 62 days (step 2, net +EGP 11,000)." */
    crashingOptimum: (days: string, step: string, net: string) =>
      `Economic optimum: ${days} days (step ${step}, net +${net}).`,
    crashingOptimumNone: "No economic optimum is confirmed.",
    colStep: "Step",
    colCrashed: "Crashed",
    colDurationAfter: "Duration after",
    colStepCost: "Step cost",
    colCumulativeCost: "Cumulative cost",
    colNetBenefitStep: "Net benefit (step)",
    lecture4Heading: "Lecture 4 classroom crashing (finding E-01)",
    lecture4Body: (netAtMinimum: string) =>
      `Classroom sequence 20 → 19 → 18 → 17 days (crash c $300, e $600, f $800; total benefit $3,000; net benefit +$1,300). The 17-day point is the economic stopping point, not the technical minimum: the network can reach 15 days at +$4,000 total cost (net ${netAtMinimum}), which is less than the +$1,300 at 17 days — so the economic optimum stays at 17 days. The workbook labels 17 days “Minimum duration”; the engine reports the true technical minimum separately and this report shows both.`,
    section9Title: "9 · Nonlinear cost analysis (Lecture 5)",
    nonlinearIntroLabel: "Cost function",
    /** ", market price Cm = 1,000, feasible domain x ≥ 0." */
    nonlinearIntroSuffix: (price: string) => `, market price Cm = ${price}, feasible domain x ≥ 0.`,
    colNonlinearResult: "Result",
    colNonlinearValue: "Value",
    nonlinearOptimum: "Profit-maximising volume x*",
    nonlinearOptimumNone: "No finite maximum",
    nonlinearMaxProfit: "Maximum profit",
    nonlinearOptimumKind: "Optimum kind",
    nonlinearSecondDerivative: "π″(x*) — second-derivative test",
    nonlinearMinAvc: "Minimum AVC (minimum acceptable price)",
    /** "123.45 at x = 3.00" */
    minAvcValue: (value: string, x: string) => `${value} at x = ${x}`,
    nonlinearTotalCostAtMinAvc: "Total cost at min-AVC volume",
    nonlinearBreakEvenVolumes: "Break-even volumes",
    nonlinearBreakEvenNone: "None in [0, 100]",
    /** "Loss at price 5, x = 2" */
    nonlinearShutdownLoss: (price: string, volume: string) => `Loss at price ${price}, x = ${volume}`,
    /** "Stationary points: x = 3.00 (maximum, π″ = −10.00); x = … Rejected roots outside x ≥ 0: …" */
    stationaryPoints: (points: string, rejected: string) =>
      `Stationary points: ${points}${rejected}`,
    /** "x = 3.00 (maximum, π″ = −10.00)" */
    stationaryPoint: (x: string, classification: string, second: string) =>
      `x = ${x} (${classification}, π″ = ${second})`,
    /** ". Rejected roots outside x ≥ 0: −1.00." */
    rejectedRoots: (roots: string) => `. Rejected roots outside x ≥ 0: ${roots}.`,
    e02Note:
      "Note: the workbook's Nonlinear B23 mislabels C″(x*) = +10 as π″ (finding E-02). The correct second derivative of profit is π″(3) = −10, which is what this report uses for the maximum test.",
    section10Title: "10 · Risk analysis",
    /** "8 risks registered — 2 High, 3 Medium, 3 Low; average score 9.4. Score = probability × impact (1–5 each); bands Low 1–6, Medium 8–12, High 15–25 (scores 7, 13, 14 cannot occur as P × I products)." */
    riskIntro: (total: number, high: number, medium: number, low: number, average: string) =>
      `${total} risks registered — ${high} High, ${medium} Medium, ${low} Low; average score ${average}. Score = probability × impact (1–5 each); bands Low 1–6, Medium 8–12, High 15–25 (scores 7, 13, 14 cannot occur as P × I products).`,
    riskGatePassedTitle: "Risk gate passed — every high risk has an owner and a mitigation.",
    riskGatePassedBody: "The risk section of this report can be declared ready.",
    riskGateBlockedTitle: "Risk gate blocked — the following high risks lack an owner or a mitigation.",
    colRiskId: "ID",
    colRiskTitle: "Risk",
    colRiskScore: "P × I",
    colRiskBand: "Band",
    colRiskOwner: "Owner",
    colRiskMitigation: "Mitigation",
    riskLowNote: "Low risks are listed in the Risk Analysis module; only Medium and High risks are reproduced here.",
    section11Title: "11 · Final recommendation",
    /** "Proceed to the validation gates — and treat the underlying business as conditionally feasible, not proven. On the Base illustrative assumptions the business breaks even at 148 paid enrolments per month and recovers the EGP 825,000 investment in 7.45 months. On Conservative assumptions payback stretches to 18.74 months and Year-1 profit falls to EGP 365,400. No investment decision should be taken until the five validation gates below pass or are explicitly accepted by the owner." (The verdict itself is rendered separately as a badge.) */
    recommendationBody: (be: string, investment: string, payback: string, conservativePayback: string, conservativeProfit: string) =>
      `Proceed to the validation gates — and treat the underlying business as conditionally feasible, not proven. On the Base illustrative assumptions the business breaks even at ${be} and recovers the ${investment} investment in ${payback}. On Conservative assumptions payback stretches to ${conservativePayback} and Year-1 profit falls to ${conservativeProfit}. No investment decision should be taken until the five validation gates below pass or are explicitly accepted by the owner.`,
    /** "148 paid enrolments per month" / "no break-even volume" */
    recommendationBeDefined: (threshold: string) => `${threshold} paid enrolments per month`,
    recommendationBeUndefined: "no break-even volume",
    colGate: "Gate",
    colRequirement: "Requirement",
    colStatus: "Status",
    appendixATitle: "Appendix A · Assumption register",
    appendixAIntro:
      "Every figure in this report traces to one of these assumptions or to a sourced fact in Appendix B. Confidence “Low” means the value is illustrative until its gate passes.",
    colAssumptionId: "ID",
    colAssumption: "Assumption",
    colAssumptionValue: "Value",
    colConfidence: "Confidence",
    confidenceMediumHigh: "Medium-High",
    confidenceLowMedium: "Low-Medium",
    colValidatedBy: "Validated by",
    appendixBTitle: "Appendix B · Sources & references",
    colSourceId: "ID",
    colSource: "Source",
    colSourceDate: "Date",
    colSourceFacts: "Facts used",
    appendixBNote:
      "Market definitions differ by source (online education only vs broader EdTech vs paid-learner EdTech vs smart learning); this report shows the range, never a single picked number. Lecture exercises are transcribed from Project_Management_Lectures.pdf, Lecture_5.pdf and Lecture_6.pdf; board-arithmetic discrepancies D1–D6 are documented in Blueprint v1.1 §3.5, with corrected values used throughout.",
    appendixCTitle: "Appendix C · Validation status",
    /** "Mathematical engines: pure TypeScript, tested independently of the UI (FIN / PM / LOC / NL suites; workbook parity checked). This snapshot was generated from the live study state at 5 Dec 2026; the study was last updated at 5 Dec 2026. Validation gates: 3 of 5 passed or accepted. Risk gate: passed. This document is a DRAFT — assumptions unvalidated." */
    appendixCBody: (generated: string, updated: string, passed: number, total: number, riskGate: string, draftSentence: string) =>
      `Mathematical engines: pure TypeScript, tested independently of the UI (FIN / PM / LOC / NL suites; workbook parity checked). This snapshot was generated from the live study state at ${generated}; the study was last updated at ${updated}. Validation gates: ${passed} of ${total} passed or accepted. Risk gate: ${riskGate}. ${draftSentence}`,
    appendixCDraft: "This document is a DRAFT — assumptions unvalidated.",
    appendixCComplete:
      "All gates passed or accepted — the DRAFT indication is cleared, and the recommendation remains conditional on the assumptions in Appendix A.",
    riskGatePassedWord: "passed",
    riskGateBlockedWord: "blocked",
    appendixCNote:
      "Operating profit in this report is pre-tax and pre-depreciation. It is never labelled “net profit”. ROI is simple net ROI over the stated 3-year horizon, with the gross ratio shown separately.",
    /** "Smart Academy — Feasibility Study Report · Base scenario · Generated 5 Dec 2026 · DRAFT — ASSUMPTIONS UNVALIDATED" */
    printFooter: (scenario: string, generated: string, status: string) =>
      `Smart Academy — Feasibility Study Report · ${scenario} scenario · Generated ${generated} · ${status}`,
    printFooterDraft: "DRAFT — ASSUMPTIONS UNVALIDATED",
    printFooterComplete: "Validation gates complete",
    /* ---- Labels embedded in the snapshot by lib/report.ts ---- */
    snapshot: {
      /** "Passed — Gate G-1" */
      gatePassed: (gateId: string) => `Passed — Gate ${gateId}`,
      /** "Accepted by owner — Gate G-1" */
      gateAccepted: (gateId: string) => `Accepted by owner — Gate ${gateId}`,
      /** "Pending — Gate G-1" */
      gatePending: (gateId: string) => `Pending — Gate ${gateId}`,
      noGate: "No gate recorded",
      ownerSetStatus: "Illustrative — owner-set, unvalidated",
      separateBudgetStatus: "Separate budget",
      assumptionLabels: {
        "A-01": "Course price",
        "A-02a": "Instructor share",
        "A-02b": "Support & materials",
        "A-03": "Fixed operating cost",
        "A-04": "Year-1 paid enrolments",
        "A-05": "Enrolment growth",
        "A-07": "Payment processing fee",
        "A-11": "Financial benefit per day saved (crashing)",
        "A-12": "Hosted LMS (no LMS capex)",
        "A-13": "Feasibility-platform build budget",
        "A-14": "Business initial investment I₀",
      },
      assumptionValidatedBy: {
        "A-01": "Gate G-4 (demand experiment)",
        "A-02a": "Gate G-1 (instructor quotations)",
        "A-02b": "Gate G-3 (priced content plan)",
        "A-03": "Gate G-3 (priced content plan)",
        "A-04": "Gate G-4 (demand experiment)",
        "A-05": "Gate G-4 (demand experiment)",
        "A-07": "Gate G-2 (payment-fee confirmation)",
        "A-11": "Owner-set input (OD-09)",
        "A-12": "Gate G-5 (legal and tax review)",
        "A-13": "Separate budget — excluded from every business ROI and payback figure",
        "A-14": "Gate G-3 (priced content plan)",
      },
      /** "EGP 1,000 / paid enrolment" */
      perEnrolmentValue: (value: string) => `${value} / paid enrolment`,
      /** "EGP 54,000 / month" */
      perMonthValue: (value: string) => `${value} / month`,
      /** "220 / month" */
      enrolmentsValue: (value: string) => `${value} / month`,
      /** "Year 2 +50%, Year 3 +36%" */
      growthValue: (growth2: string, growth3: string) => `Year 2 +${growth2}%, Year 3 +${growth3}%`,
      /** "3.0% of price (EGP 30.00 / enrolment at current price)" */
      feeValue: (pct: string, perEnrolment: string) => `${pct} of price (${perEnrolment} / enrolment at current price)`,
      /** "EGP 10,000 / day" */
      benefitPerDayValue: (value: string) => `${value} / day`,
      /** "Business launches on an existing hosted LMS; subscription inside fixed cost" */
      lmsValue: "Business launches on an existing hosted LMS; subscription inside fixed cost",
      /** "EGP 420,000 — separate from business investment" */
      platformBudgetValue: (value: string) => `${value} — separate from business investment`,
      /** "Transport-volume crossover: the sites cost the same at 101.19 trips/month. Below it Site B is cheaper; above it the other site is cheaper. This is a different variable from the blueprint's fixed-cost-only statement ("no break-even volume — Site B is cheaper at every volume"), which excludes transport (finding E-06)." */
      crossoverNote: (trips: string, cheaper: string, other: string) =>
        `Transport-volume crossover: the sites cost the same at ${trips} trips/month. Below it ${cheaper} is cheaper; above it ${other} is cheaper. This is a different variable from the blueprint's fixed-cost-only statement ("no break-even volume — Site B is cheaper at every volume"), which excludes transport (finding E-06).`,
      boardCrossoverNote:
        'The board wrote "V = 17.44 m³" for the crossover. That value does not reproduce from the board\'s own equation (discrepancy D3); the exact crossover from the board\'s coefficients is 17,473 m³ (17,080 m³ with the lecturer\'s rounded coefficients 6.9 vs 4.9).',
    },
  },
};

export const riskReportAr: typeof riskReportEn = {
  risk: {
    eyebrow: "الوحدة 9 · تحليل المخاطر",
    title: "تحليل المخاطر",
    description:
      "سجل المخاطر، مُقيَّم بالاحتمال × الأثر. انقر على خلية في المصفوفة لتصفية السجل وعرض المخاطر الموجودة في تلك الخلية فقط. كل خطر مرتفع يحتاج إلى مالك وإجراء تخفيف قبل أن يُعلَن التقرير النهائي جاهزًا.",
    addRisk: "إضافة خطر",
    closeAddForm: "إغلاق نموذج إضافة الخطر",
    kpiTotal: "المخاطر في السجل",
    kpiTotalSub: "مرتبة حسب الدرجة، الأعلى أولًا",
    kpiHigh: "مرتفع (15–25)",
    kpiHighSub: "يتطلب مالكًا + إجراء تخفيف",
    kpiMedium: "متوسط (8–12)",
    kpiMediumSub: "تحت المراقبة، بمالك معيَّن",
    kpiLow: "منخفض (1–6)",
    kpiLowSub: (average: string) => `متوسط الدرجة ${average}`,
    gateTitlePassed: "بوابة جاهزية التقرير — تم اجتيازها",
    gateSubtitlePassed:
      "كل خطر مرتفع له مالك وإجراء تخفيف. يمكن إعلان قسم المخاطر في التقرير النهائي جاهزًا.",
    gateTitleBlocked: "بوابة جاهزية التقرير — محظورة",
    gateSubtitleBlocked:
      "لا يمكن إعلان التقرير النهائي جاهزًا بينما يوجد خطر مرتفع بلا مالك أو بلا إجراء تخفيف.",
    gatePassedTitle: "تم اجتياز البوابة — جميع المخاطر المرتفعة لها مالك وإجراء تخفيف.",
    gatePassedBody:
      "كل خطر بدرجة 15 أو أكثر له مالك مسمّى وإجراء تخفيف مكتوب. يمكن إعلان قسم المخاطر في التقرير النهائي جاهزًا.",
    gateBlockedTitle: "البوابة محظورة — مخاطر مرتفعة بلا مالك أو بلا إجراء تخفيف.",
    gateBlockedBody:
      "أضف المالك وإجراء التخفيف المفقودين في السجل أدناه لفتح هذه البوابة.",
    missingOwner: "(بلا مالك)",
    missingMitigation: "(بلا إجراء تخفيف)",
    matrixTitle: "مصفوفة المخاطر (5 × 5)",
    matrixSubtitle:
      "الصفوف = الاحتمال، والأعمدة = الأثر. لون الخلية يتبع نطاق حاصل ضرب الاحتمال × الأثر. انقر على خلية للتصفية.",
    matrixAria: "مصفوفة المخاطر — انقر على خلية لتصفية السجل",
    bandsNote:
      "النطاقات: منخفض 1–6، ومتوسط 8–12، ومرتفع 15–25. الدرجات 7 و13 و14 لا يمكن أن تنتج من ضرب الاحتمال × الأثر، فلا تقع أي درجة بين النطاقات — التصنيف كامل وغير متداخل.",
    legendLow: "منخفض (1–6)",
    legendMedium: "متوسط (8–12)",
    legendHigh: "مرتفع (15–25)",
    filterBadge: (p: number, i: number, count: number) =>
      `التصفية: احتمال ${p} × أثر ${i} — ${count} ${count === 1 ? "خطر" : "مخاطر"}`,
    clearFilter: "مسح التصفية",
    cellLabel: (p: number, i: number, count: number, band: string) =>
      `الاحتمال ${p}، الأثر ${i}: ${count} ${count === 1 ? "خطر" : "مخاطر"}، النطاق ${band} — انقر للتصفية`,
    cellTitle: (p: number, i: number, count: number, band: string) =>
      `احتمال ${p} × أثر ${i} = ${p * i} (${band}) — ${count} ${count === 1 ? "خطر" : "مخاطر"}`,
    bandLow: "منخفض",
    bandMedium: "متوسط",
    bandHigh: "مرتفع",
    registerTitle: "سجل المخاطر",
    registerSubtitle:
      "عدِّل الاحتمال والأثر والمالك وإجراء التخفيف والمحفز في موضعه. تُعاد حساب الدرجات والنطاقات فورًا.",
    registerEmpty: "لا توجد مخاطر في هذه الخلية.",
    registerEmptyHint: "امسح تصفية المصفوفة لعرض السجل كاملًا.",
    colId: "الرمز",
    colRisk: "الخطر",
    colCategory: "الفئة",
    colProbability: "الاحتمال",
    colImpact: "الأثر",
    colScore: "الدرجة",
    colOwner: "المالك",
    colMitigation: "إجراء التخفيف",
    colTrigger: "المحفز",
    colActions: "إجراءات",
    needsOwnerMitigation: "يحتاج مالكًا + إجراء تخفيف",
    needsOwner: "يحتاج مالكًا",
    needsMitigation: "يحتاج إجراء تخفيف",
    categoryMarket: "السوق",
    categoryOperational: "التشغيل",
    categoryFinancial: "المالية",
    categoryTechnical: "الفنية",
    delete: "حذف",
    deleteConfirm: "تأكيد الحذف؟",
    deleteYes: "نعم، احذف",
    deleteCancel: "إلغاء",
    titleAria: (id: string) => `عنوان الخطر ${id}`,
    categoryAria: (id: string) => `فئة الخطر ${id}`,
    probabilityAria: (id: string) => `احتمال الخطر ${id}، من 1 إلى 5`,
    impactAria: (id: string) => `أثر الخطر ${id}، من 1 إلى 5`,
    ownerAria: (id: string) => `مالك الخطر ${id}`,
    mitigationAria: (id: string) => `إجراء تخفيف الخطر ${id}`,
    triggerAria: (id: string) => `محفز مراقبة الخطر ${id}`,
    addTitle: (id: string) => `إضافة خطر — الرمز التالي ${id}`,
    addSubtitle:
      "يُمنح الرمز تلقائيًا. الاحتمال والأثر من 1 إلى 5؛ وتُشتق الدرجة والنطاق منهما.",
    fieldDescription: "وصف الخطر",
    fieldCategory: "الفئة",
    fieldProbability: "الاحتمال (1–5)",
    fieldImpact: "الأثر (1–5)",
    fieldOwner: "المالك",
    fieldOwnerHint: "مطلوب للمخاطر المرتفعة (الدرجة 15–25).",
    fieldTrigger: "محفز المراقبة",
    fieldMitigation: "إجراء التخفيف",
    fieldMitigationHint: "مطلوب للمخاطر المرتفعة (الدرجة 15–25).",
    placeholderDescription: "مثال: التحاق أقل من 150 شهريًا في السنة الأولى",
    placeholderOwner: "مثال: المالك",
    placeholderTrigger: "مثال: مراجعة شهرية للالتحاق مقابل التعادل 103",
    placeholderMitigation:
      "مثال: قائمة انتظار قبل الإطلاق + دفعة تجريبية مدفوعة قبل الإنفاق الكامل على المحتوى",
    addErrorTitle: "تعذّرت إضافة الخطر",
    addErrorEmptyTitle: "اكتب وصفًا موجزًا للخطر قبل إضافته.",
    addErrorDuplicate: (id: string) => `يوجد خطر بالرمز ${id} بالفعل.`,
    addButton: (id: string) => `إضافة الخطر ${id}`,
    cancel: "إلغاء",
  },
  report: {
    eyebrow: "الوحدة 9 · تقرير الجدوى النهائي",
    title: "تقرير الجدوى النهائي",
    description:
      "لقطة مجمَّدة للدراسة الحالية. تُحسب الأرقام من مخزن الافتراضات الحي لحظة عرض هذه الصفحة — صدِّر ملف PDF لتجميدها في مستند.",
    exportJson: "تصدير الدراسة (JSON)",
    exportPdf: "تصدير PDF (طباعة)",
    languageTitle: "لغة التقرير",
    languageHint:
      "اختر لغة هذا التقرير. تبديل اللغة يبدِّل التطبيق كاملًا — فالتقرير وجداوله وملف PDF المطبوع تتبع جميعها اللغة المختارة هنا.",
    languageArabic: "العربية — تقرير بالعربية",
    languageEnglish: "English — تقرير بالإنجليزية",
    languageNote:
      "يُطبع ملف PDF باللغة المختارة هنا. العربية تُطبع من اليمين إلى اليسار بحروف متصلة؛ والإنجليزية تُطبع من اليسار إلى اليمين.",
    gatesTitle: "بوابات التحقق — التحكم في إشارة المسودة",
    gatesSubtitle:
      "تُرفع إشارة المسودة فقط عندما تُجتاز البوابات الخمس جميعها أو يقبلها المالك صراحةً. قبول البوابة قرار للمالك، ويُسجَّل هنا.",
    gatePending: "معلَّقة",
    gatePassed: "تم اجتيازها",
    gateAccepted: "قبلها المالك",
    draftCalloutTitle: (pending: number, total: number) =>
      `مسودة — ${pending} من ${total} بوابات تحقق ما زالت معلَّقة.`,
    draftCalloutBody:
      "يحمل التقرير أدناه إشارة «مسودة — الافتراضات غير مُتحقَّق منها». وتُرفع هذه الإشارة فقط عندما تُجتاز كل بوابة أو تُقبل.",
    completeCalloutTitle: "اكتملت بوابات التحقق — رُفعت إشارة المسودة.",
    completeCalloutBody:
      "تم اجتياز البوابات الخمس جميعها أو قبلها المالك. وهذا لا يثبت النجاح التجاري: فالتوصية تظل مشروطة بالافتراضات الواردة في الملحق.",
    gateStatusAria: (id: string, name: string) => `حالة بوابة التحقق ${id} ${name}`,
    gateNames: {
      "G-1": {
        name: "عروض أسعار المدرّبين",
        description: "عروض أسعار مكتوبة من المدرّبين تؤكد حصة المدرّب لكل تسجيل.",
      },
      "G-2": {
        name: "تأكيد رسوم الدفع",
        description: "تأكيد مكتوب لرسوم معالجة المدفوعات من مزود خدمة الدفع.",
      },
      "G-3": {
        name: "خطة محتوى مسعَّرة",
        description: "خطة مسعَّرة لإنتاج المحتوى والاستضافة والتكلفة التشغيلية الثابتة.",
      },
      "G-4": {
        name: "تجربة الطلب",
        description: "تجربة مدفوعة صغيرة تختبر صحة افتراض الالتحاق في السنة الأولى.",
      },
      "G-5": {
        name: "المراجعة القانونية والضريبية",
        description: "مراجعة قانونية وضريبية لنموذج العمل والعقود ونظام إدارة التعلم المستضاف.",
      },
    },
    tocTitle: "المحتويات",
    tocHint: "انتقل إلى قسم من أقسام التقرير.",
    tocSections: [
      "الملخص التنفيذي",
      "مفهوم العمل",
      "نتائج السوق",
      "التحليل الفني والتشغيلي",
      "النموذج المالي",
      "مقارنة السيناريوهات",
      "تحليل الموقع",
      "جدول المشروع — المسار الحرج وبيرت وضغط المدة",
      "تحليل التكلفة غير الخطية (المحاضرة 5)",
      "تحليل المخاطر",
      "التوصية النهائية",
      "الملحق أ · سجل الافتراضات",
      "الملحق ب · المصادر والمراجع",
      "الملحق ج · حالة التحقق",
    ],
    printHeaderTitle: "سمارت أكاديمي — تقرير دراسة الجدوى · المخطط الإصدار 1.1",
    printHeaderSub: (scenario: string, generated: string) =>
      `لقطة: سيناريو ${scenario} · أُنشئت في ${generated} · الأرقام مجمَّدة عند التصدير`,
    coverMeta: (scenario: string, generated: string, updated: string) =>
      `لقطة: سيناريو ${scenario} · أُنشئت في ${generated} · آخر تحديث للدراسة ${updated} · الأرقام مجمَّدة عند التصدير`,
    draftBannerTitle: "مسودة — الافتراضات غير مُتحقَّق منها",
    draftBannerBody: (pending: number, total: number) =>
      `هذا التقرير مسودة. ما زالت ${pending} من ${total} بوابات تحقق معلَّقة؛ ولا ينبغي اتخاذ أي قرار استثماري حتى تُجتاز أو يقبلها المالك صراحةً. والتوصية أدناه مشروطة، وليست نجاحًا تجاريًا مثبتًا.`,
    gatesCompleteBannerTitle: "اكتملت بوابات التحقق — رُفعت إشارة المسودة.",
    gatesCompleteBannerBody:
      "تم اجتياز البوابات الخمس جميعها أو قبلها المالك. وتظل التوصية مشروطة بالافتراضات الواردة في الملحق.",
    recommendationBadge: (verdict: string) => `التوصية: ${verdict}`,
    verdict: "مجدٍ بشروط",
    riskGateBadgePassed: "بوابة المخاطر: جميع المخاطر المرتفعة لها مالك + إجراء تخفيف",
    riskGateBadgeBlocked: "بوابة المخاطر: مخاطر مرتفعة غير مكتملة",
    coverLead: (scenario: string, be: string, investment: string, payback: string, profit: string) =>
      `وفق افتراضات سيناريو ${scenario}، يحقق العمل التعادل عند ${be}، ويسترد استثمار الأعمال البالغ ${investment} خلال ${payback}، ويحقق ربحًا تشغيليًا قدره ${profit} في السنة الأولى (قبل الضرائب وقبل الإهلاك). وتقوم جدوى العمل أو تسقط على الالتحاق — وهو بالضبط ما وُجدت تجربة الطلب (البوابة G-4) لاختباره.`,
    coverBeDefined: (threshold: string) => `${threshold} تسجيلًا مدفوعًا شهريًا`,
    coverBeUndefined: "لا يوجد حجم تعادل (انظر § النموذج المالي)",
    kpiInvestment: "استثمار الأعمال I₀",
    kpiInvestmentSub: "ميزانية المنصة منفصلة",
    kpiBreakEven: "التعادل (التشغيلي)",
    kpiBreakEvenSub: (continuous: string) => `القيمة المستمرة ${continuous}`,
    kpiPayback: "فترة الاسترداد",
    kpiPaybackSub: "محسوبة بالمعادلة من التدفق النقدي الشهري",
    kpiYear1Profit: "ربح السنة الأولى التشغيلي",
    kpiYear1ProfitSub: (scenario: string) => `سيناريو ${scenario}`,
    section1Title: "1 · الملخص التنفيذي",
    section1Body:
      "سمارت أكاديمي عمل مقترح للتعليم الإلكتروني في السوق المصرية. يقيِّم هذا التقرير ما إذا كان إطلاقه وتشغيله مجديًا ماليًا وتجاريًا وفنيًا وتشغيليًا، مستخدمًا مخزن الافتراضات الحي في منصة دراسة الجدوى. وقد حُسب كل رقم في هذا التقرير من الافتراضات الواردة في الملحق — فغيِّر افتراضًا يتغير التقرير معه.",
    findingMarket: "السوق",
    findingMarketValue:
      "كبيرة ومتنامية؛ وتتراوح التقديرات بين 309 و1,182 مليون دولار حسب التعريف — ويُعرض النطاق كاملًا، لا رقمًا واحدًا منتقى",
    findingTechnical: "الفنية",
    findingTechnicalValue: "ممكنة؛ بنية سلعية؛ والخطر في صحة الحسابات",
    findingOperational: "التشغيلية",
    findingOperationalValue: "ممكنة بفريق أساسي صغير ومدرّبين متعاقدين",
    findingFinancial: "المالية",
    findingFinancialValue: (be: string, profit: string, scenario: string) =>
      `التعادل ${be} تسجيلًا مدفوعًا شهريًا؛ والربح التشغيلي في السنة الأولى ${profit} (${scenario})`,
    findingFinancialValueNone: "لا يوجد حجم تعادل — المساهمة غير موجبة",
    findingSchedule: "الجدول",
    findingScheduleValue: (days: string, probability: string) =>
      `البناء ${days} يوم عمل؛ واحتمال ${probability} للإنجاز خلال 75 يومًا`,
    findingScheduleValueNone: "الجدول غير صالح — انظر § الجدول",
    findingSchedulePertNone: "تحليل بيرت غير متاح",
    findingRisks: "المخاطر",
    findingRisksValue: (high: number, medium: number, low: number, complete: boolean) =>
      `${high} مرتفعة، و${medium} متوسطة، و${low} منخفضة — ${complete ? "جميع المخاطر المرتفعة لها مالك وإجراء تخفيف" : "بوابة المخاطر المرتفعة لم تُجتَز"}`,
    colFinding: "النتيجة",
    colResult: "القيمة",
    section2Title: "2 · مفهوم العمل",
    section2Body:
      "تقترح سمارت أكاديمي دورات تعليمية إلكترونية للسوق المصرية، مع مركز مادي مختلط اختياري (يُقيَّم على حدة في § الموقع — ولا يرث العمل الإلكتروني وحده تكاليف المركز الاختياري أبدًا). والإيراد رسوم دورات لكل تسجيل مدفوع؛ والتكاليف حصص المدرّبين والدعم والمواد، ورسوم معالجة مدفوعات مرتبطة بالسعر، وتكاليف تشغيلية ثابتة شهرية. ويُطلق العمل على نظام إدارة تعلم مستضاف قائم — فالاشتراك داخل التكلفة الثابتة، ومن ثم لا تُدرج أي نفقات رأسمالية لنظام إدارة التعلم. ولو لزم نظام مخصص، لكان بندًا رأسماليًا منفصلًا، لا مبلغًا يُطوى بصمت داخل ميزانية المنصة.",
    section2Body2: (budget: string) =>
      `أما منصة الجدوى نفسها — هذا التطبيق — فهي منتج منفصل بميزانية خاصة قدرها ${budget}. وتُستبعد تكلفتها من كل رقم من أرقام عائد الاستثمار وفترة الاسترداد في هذا التقرير.`,
    section3Title: "3 · نتائج السوق",
    section3Body: (enrolments: string) =>
      `تختلف تقديرات حجم السوق باختلاف التعريف (التعليم الإلكتروني وحده، أو تكنولوجيا التعليم الأوسع، أو التعلم الذكي)، لذا يعرض التقرير النطاق عبر المصادر S5–S7: 309–1,182 مليون دولار. ويُنمذج الطلب من الأسفل إلى الأعلى: السكان المستهدفون القابلون للوصول ← الحصة القابلة للوصول ← معدل التحويل ← الالتحاقات المدفوعة المتوقعة. وافتراض السنة الأولى البالغ ${enrolments} تسجيلًا مدفوعًا شهريًا هو افتراض توضيحي (A-04، الثقة منخفضة)، وليس نتيجة مشتقة — ولا يتحقق منه إلا تجربة الطلب (البوابة G-4). ولا تُختلق في هذه الدراسة أي إيرادات أو أسعار أو إحصاءات التحاق للمنافسين؛ وسجل المصادر في § المصادر.`,
    section3Facts:
      "حقائق موثَّقة: 28.9 مليون طالب في التعليم قبل الجامعي 2024/25 (الجهاز المركزي للتعبئة العامة والإحصاء، S1)؛ و74.6% من مستخدمي الإنترنت في 2024 (البنك الدولي، S3)؛ و113.19 مليون خط جوال و84.24 مليون مستخدم نشط للإنترنت عبر الجوال (الجهاز المركزي للتعبئة العامة والإحصاء، S4).",
    section4Title: "4 · التحليل الفني والتشغيلي",
    section4Body:
      "البنية التقنية سلعية (نظام إدارة تعلم مستضاف، واستوديو تسجيل، واستضافة قياسية) وممكنة. ونموذج التشغيل فريق أساسي صغير مع مدرّبين متعاقدين؛ وتكلفة الموظفين هي بند رواتب الموظفين داخل التكلفة الثابتة. وإنتاج الدورات، وتأهيل المدرّبين، وتأهيل الطلاب، وتصعيد الدعم، وإدارة المدفوعات والمبالغ المستردة محددة كسير عمل، لكلٍّ منها دور مسؤول ونقطة فشل، في وحدة الجدوى الفنية والتشغيلية.",
    colFixedComponent: "مكوّن التكلفة الثابتة",
    colEgpPerMonth: "ج.م. / شهريًا",
    fixedStaff: "رواتب الموظفين",
    fixedHosting: "الاستضافة + تراخيص نظام إدارة التعلم",
    fixedMarketing: "التسويق",
    fixedAdmin: "إدارية",
    fixedOther: "ثابتة أخرى",
    fixedTotal: "إجمالي التكلفة الثابتة F",
    fixedCaption: "تفصيل التكلفة الثابتة — تفصيل توضيحي للإجمالي الشهري المعتمد (A-03).",
    section5Title: "5 · النموذج المالي",
    kpiPrice: "سعر الدورة",
    kpiPriceSub: "لكل تسجيل مدفوع",
    kpiVariableCost: "التكلفة المتغيرة / التسجيل",
    kpiVariableCostSub: (fee: string) => `تشمل الرسوم ${fee}`,
    kpiContribution: "المساهمة / التسجيل",
    kpiContributionSub: (margin: string) => `الهامش ${margin}`,
    kpiMonthlyProfit: "الربح الشهري (بحجم السنة الأولى)",
    kpiMonthlyProfitSub: (enrolments: string) => `عند ${enrolments} تسجيلًا شهريًا`,
    formulaVariableCost: "التكلفة المتغيرة لكل تسجيل: v = حصة المدرّب + الدعم + نسبة الرسوم × السعر",
    formulaVariableCostSub: (share: string, support: string, feePct: string, price: string) =>
      `${share} + ${support} + ${feePct} × ${price}`,
    formulaVariableCostResult: (cost: string) => `${cost} لكل تسجيل (الرسوم تتبع السعر ديناميكيًا)`,
    formulaBreakEven: "التعادل: BEP = F / (السعر − v)",
    formulaBreakEvenSub: (fixed: string, price: string, variable: string, continuous: string) =>
      `${fixed} / (${price} − ${variable}) = ${continuous}`,
    formulaBreakEvenSubNone: "المساهمة غير موجبة — لا يوجد حجم تعادل.",
    formulaBreakEvenResult: (threshold: string, revenue: string) =>
      `${threshold} تسجيلًا مدفوعًا شهريًا (العتبة التشغيلية)؛ وإيراد التعادل ${revenue}`,
    formulaBreakEvenResultNone: "غير معرَّف",
    formulaRoi: "صافي عائد الاستثمار البسيط (3 سنوات): (ربح التشغيل 3 سنوات − I₀) / I₀",
    formulaRoiSub: (profit: string, investment: string) => `(${profit} − ${investment}) / ${investment}`,
    formulaRoiResult: (netRoi: string, gross: string) =>
      `${netRoi} صافي عائد الاستثمار · النسبة الإجمالية ${gross} (تُعرض منفصلة، ولا تُقتبس أبدًا كعائد استثمار)`,
    formulaRoiNote: "الربح التشغيلي قبل الضرائب وقبل الإهلاك — ولا يُسمَّى أبدًا «صافي الربح».",
    colYear: "السنة",
    colEnrolmentsPerMonth: "التسجيلات / شهريًا",
    colRevenue: "الإيراد",
    colTotalCost: "التكلفة الإجمالية",
    colOperatingProfit: "الربح التشغيلي",
    colCumulativeProfit: "الربح التراكمي",
    rowYear1: "السنة 1",
    rowYear2: "السنة 2",
    rowYear3: "السنة 3",
    row3YearTotal: "إجمالي 3 سنوات",
    yearlyCaption:
      "ملخص سنوي مجمَّع من التدفق النقدي لـ 36 شهرًا (المصدر الوحيد للحقيقة). وتكلفة الوحدة في السنة الأولى تُحسب بحجم السنة الأولى؛ وتظهر «—» عند الحجم صفر، ولا تظهر أبدًا كقيمة لا نهائية.",
    paybackParagraph: (payback: string, investment: string, delta: string) =>
      `فترة الاسترداد: ${payback} — الشهر 0 هو تدفق خارج قدره ${investment}؛ وشهر الاسترداد هو أول شهر يصبح فيه التدفق النقدي التراكمي غير سالب، باستيفاء داخل ذلك الشهر. والحساسية: حركة سعر +10% تغيِّر الربح التشغيلي للسنة الأولى بمقدار ${delta} (رسوم الدفع تتبع السعر، فتتحرك التكلفة المتغيرة معه).`,
    paybackNotRecovered: "لا يُسترد خلال 36 شهرًا",
    paybackMonths: (months: string) => `${months} شهرًا`,
    perMonthShort: (value: string) => `${value} / شهريًا`,
    monthsShort: (value: string) => `${value} شهر`,
    daysShort: (value: string) => `${value} يوم`,
    colInvestment: "استثمار الأعمال I₀",
    colEgp: "ج.م.",
    colNote: "ملاحظة",
    colValue: "القيمة",
    rowSubtotal: "المجموع الفرعي",
    rowContingency: "الاحتياطي — 10% من المجموع الفرعي",
    rowContingencyNote: "نسبة 10% حقيقية",
    rowInvestmentTotal: "إجمالي استثمار الأعمال I₀",
    platformBudgetParagraph: (total: string, parts: string) =>
      `ميزانية بناء منصة الجدوى: ${total} (${parts}) — منفصلة عن استثمار الأعمال ومستبعدة من كل رقم من أرقام عائد الاستثمار وفترة الاسترداد أعلاه.`,
    section6Title: "6 · مقارنة السيناريوهات",
    colScenario: "السيناريو",
    colPrice: "السعر",
    colVariableCost: "التكلفة المتغيرة",
    colFixedPerMonth: "ثابت / شهريًا",
    colY1Enrolments: "تسجيلات السنة 1 / شهريًا",
    colY1Profit: "ربح السنة 1",
    col3yrProfit: "ربح 3 سنوات",
    colPayback: "الاسترداد",
    colNetRoi3yr: "صافي عائد الاستثمار 3 سنوات",
    colBreakEven: "التعادل",
    scenarioCaption:
      "كل سيناريو مجموعة افتراضات كاملة ومستقلة. وتعديل أحدها لا يغيِّر الآخر أبدًا. وفترة الاسترداد محسوبة بالمعادلة من التدفق النقدي الشهري في السنوات الثلاث جميعها.",
    scenarioParagraph: (conservative: string, base: string) =>
      `الفرق بين نتيجتي السيناريو المتحفظ والأساسي هو الالتحاق — نحو ${conservative} مقابل ${base} تسجيلًا مدفوعًا شهريًا في السنة الأولى — وهو بالضبط ما وُجدت تجربة الطلب (البوابة G-4) لاختباره.`,
    section7Title: "7 · تحليل الموقع",
    locationIntro:
      "مركز مادي اختياري (12 شهرًا، بالجنيه المصري). ولا يرث العمل الإلكتروني وحده هذه التكاليف؛ والخيار المختلط صريح.",
    colSetup: "التجهيز (مرة واحدة)",
    colRent: "الإيجار / شهريًا",
    colSecurity: "الأمن / شهريًا",
    colOperating: "التشغيل / شهريًا",
    colTransport: "النقل / شهريًا",
    colMonthlyTotal: "الإجمالي الشهري",
    colPeriodTotal: "إجمالي الفترة (12 شهرًا)",
    locationDifference: (difference: string, cheaper: string, crossoverNote: string) =>
      `الفرق: ${difference} لصالح ${cheaper}. ${crossoverNote}`,
    classroomHeading: "اختيار موقع قاعة المحاضرة 6 (بالدولار)",
    classroomFixed: "ثابت (التجهيز + الإيجار + الأمن)",
    classroomVariable: "النقل المتغير",
    classroomTotal: "التكلفة الإجمالية",
    classroomParagraph: (cheaper: string, difference: string, crossover: string, rounded: string, boardNote: string) =>
      `أقل تكلفة: ${cheaper} — يوفِّر ${difference} عند 50,000 م³. ونقطة التعادل: ${crossover} ${rounded}${boardNote}`,
    classroomRounded: (rounded: string) => `(${rounded} بمعاملَي المحاضر المقرَّبَين 6.9 مقابل 4.9). `,
    classroomCrossoverNone: "لا توجد",
    taxiHeading: "تكلفة تشغيل التاكسي في المحاضرة 6 (بالجنيه)",
    taxiFixed: "التكلفة الثابتة / سنويًا",
    taxiComponentRate: "السعر لكل كم (مجموع المكونات)",
    taxiBoardRate: "السعر لكل كم (كما كُتب على السبورة، مقتطعًا)",
    taxiVariable: "التكلفة المتغيرة عند 50,000 كم",
    taxiTotal: "الإجمالي عند 50,000 كم (مصحَّح)",
    taxiTotalExtra: "الإجمالي مع 2,000 كم إضافية (مصحَّح)",
    taxiCostPerKm: "التكلفة / كم (عادية)",
    taxiCostPerKmExtra: "التكلفة / كم (مع المسافة الإضافية)",
    taxiDiscrepancyTitle: "حساب السبورة — التباين D4 (يُعرض، ولا يُصحَّح بصمت أبدًا).",
    locationUnavailableTitle: "مقارنة المواقع غير متاحة.",
    locationUnavailableBody:
      "يلزم موقعا عمل وموقعا قاعة؛ والدراسة حاليًا بها عدد أقل. استعد الأساس لعرض هذا القسم.",
    section8Title: "8 · جدول المشروع — المسار الحرج وبيرت وضغط المدة",
    scheduleInvalidTitle: "مجموعة الأنشطة غير صالحة — لا يمكن حساب أي جدول.",
    scheduleIntro: (days: string, paths: string, plural: boolean) =>
      `بناء المنصة: ${days} يوم عمل. المسار${plural ? "ات الحرجة" : " الحرج"}: ${paths}. ويستخدم التمرير الخلفي LF = أصغر LS للأنشطة اللاحقة (إصلاح الإصدار 1.1).`,
    colActivity: "النشاط",
    colSlack: "الفائض (أيام)",
    colCritical: "حرج؟",
    criticalYes: "نعم",
    criticalNo: "لا",
    pertHeading: "بيرت",
    pertBody: (expected: string, path: string, variance: string, sigma: string, z: string, probability: string, warning: string) =>
      `المدة المتوقعة ${expected} يومًا (المسار الحرج ${path})، وتباين المسار ${variance}، وσ = ${sigma}. وZ عند 75 يومًا = ${z}؛ واحتمال الإنجاز بحلول 75 يومًا = ${probability}.${warning}`,
    crashingHeading: "ضغط المدة اقتصاديًا",
    crashingBody: (benefitPerDay: string, minimumDays: string, extraCost: string, netAtMinimum: string, optimum: string, stop: string) =>
      `المنفعة لكل يوم يُوفَّر: ${benefitPerDay} / يوم (توضيحية، يحددها المالك — OD-09). والحد الأدنى الفني: ${minimumDays} يومًا بتكلفة إضافية قدرها +${extraCost}${netAtMinimum}. ${optimum} ${stop}`,
    crashingNetAtMinimum: (net: string) => ` (صافٍ ${net})`,
    crashingOptimum: (days: string, step: string, net: string) =>
      `النقطة المثلى اقتصاديًا: ${days} يومًا (الخطوة ${step}، صافٍ +${net}).`,
    crashingOptimumNone: "لم تُؤكَّد أي نقطة مثلى اقتصادية.",
    colStep: "الخطوة",
    colCrashed: "المضغوط",
    colDurationAfter: "المدة بعدها",
    colStepCost: "تكلفة الخطوة",
    colCumulativeCost: "التكلفة التراكمية",
    colNetBenefitStep: "صافي المنفعة (الخطوة)",
    lecture4Heading: "ضغط المحاضرة 4 في القاعة (النتيجة E-01)",
    lecture4Body: (netAtMinimum: string) =>
      `تسلسل القاعة 20 ← 19 ← 18 ← 17 يومًا (ضغط c بـ 300 دولار، وe بـ 600 دولار، وf بـ 800 دولار؛ وإجمالي المنفعة 3,000 دولار؛ وصافي المنفعة +1,300 دولار). ونقطة الـ 17 يومًا هي نقطة التوقف الاقتصادية، لا الحد الأدنى الفني: إذ يمكن للشبكة أن تصل إلى 15 يومًا بتكلفة إجمالية +4,000 دولار (صافٍ ${netAtMinimum})، وهو أقل من +1,300 دولار عند 17 يومًا — فيبقى الأمثل اقتصاديًا عند 17 يومًا. ويُسمِّي المصنف الـ 17 يومًا «المدة الدنيا»؛ بينما يُبلغ المحرك الحد الأدنى الفني الحقيقي على حدة، ويعرض هذا التقرير كليهما.`,
    section9Title: "9 · تحليل التكلفة غير الخطية (المحاضرة 5)",
    nonlinearIntroLabel: "دالة التكلفة",
    nonlinearIntroSuffix: (price: string) => `، وسعر السوق Cm = ${price}، والمجال الممكن x ≥ 0.`,
    colNonlinearResult: "النتيجة",
    colNonlinearValue: "القيمة",
    nonlinearOptimum: "حجم تعظيم الربح x*",
    nonlinearOptimumNone: "لا يوجد حد أقصى محدود",
    nonlinearMaxProfit: "أقصى ربح",
    nonlinearOptimumKind: "نوع النقطة المثلى",
    nonlinearSecondDerivative: "π″(x*) — اختبار المشتقة الثانية",
    nonlinearMinAvc: "أدنى متوسط تكلفة متغيرة (أدنى سعر مقبول)",
    minAvcValue: (value: string, x: string) => `${value} عند x = ${x}`,
    nonlinearTotalCostAtMinAvc: "التكلفة الإجمالية عند حجم أدنى متوسط تكلفة متغيرة",
    nonlinearBreakEvenVolumes: "أحجام التعادل",
    nonlinearBreakEvenNone: "لا يوجد في [0, 100]",
    nonlinearShutdownLoss: (price: string, volume: string) => `الخسارة عند السعر ${price}، وx = ${volume}`,
    stationaryPoints: (points: string, rejected: string) =>
      `النقاط الحرجة: ${points}${rejected}`,
    stationaryPoint: (x: string, classification: string, second: string) =>
      `x = ${x} (${classification}، π″ = ${second})`,
    rejectedRoots: (roots: string) => `. الجذور المرفوضة خارج x ≥ 0: ${roots}.`,
    e02Note:
      "ملاحظة: المصنف في Nonlinear B23 يُسمِّي C″(x*) = +10 خطأً π″ (النتيجة E-02). والمشتقة الثانية الصحيحة للربح هي π″(3) = −10، وهي ما يستخدمه هذا التقرير في اختبار الحد الأقصى.",
    section10Title: "10 · تحليل المخاطر",
    riskIntro: (total: number, high: number, medium: number, low: number, average: string) =>
      `${total} ${total === 1 ? "خطر مسجَّل" : "مخاطر مسجَّلة"} — ${high} مرتفعة، و${medium} متوسطة، و${low} منخفضة؛ ومتوسط الدرجة ${average}. والدرجة = الاحتمال × الأثر (كلٌّ من 1 إلى 5)؛ والنطاقات منخفض 1–6، ومتوسط 8–12، ومرتفع 15–25 (والدرجات 7 و13 و14 لا يمكن أن تنتج من ضرب الاحتمال × الأثر).`,
    riskGatePassedTitle: "تم اجتياز بوابة المخاطر — كل خطر مرتفع له مالك وإجراء تخفيف.",
    riskGatePassedBody: "يمكن إعلان قسم المخاطر في هذا التقرير جاهزًا.",
    riskGateBlockedTitle: "بوابة المخاطر محظورة — المخاطر المرتفعة التالية تفتقر إلى مالك أو إجراء تخفيف.",
    colRiskId: "الرمز",
    colRiskTitle: "الخطر",
    colRiskScore: "الاحتمال × الأثر",
    colRiskBand: "النطاق",
    colRiskOwner: "المالك",
    colRiskMitigation: "إجراء التخفيف",
    riskLowNote: "المخاطر المنخفضة مذكورة في وحدة تحليل المخاطر؛ ولا تُعاد هنا إلا المخاطر المتوسطة والمرتفعة.",
    section11Title: "11 · التوصية النهائية",
    recommendationBody: (be: string, investment: string, payback: string, conservativePayback: string, conservativeProfit: string) =>
      `تابع إلى بوابات التحقق — وتعامل مع العمل الأساسي كمجدٍ بشروط، لا كنجاح مثبت. فوفق الافتراضات التوضيحية الأساسية يحقق العمل التعادل عند ${be} ويسترد استثمار ${investment} خلال ${payback}. ووفق الافتراضات المتحفظة تمتد فترة الاسترداد إلى ${conservativePayback} وينخفض ربح السنة الأولى إلى ${conservativeProfit}. ولا ينبغي اتخاذ أي قرار استثماري حتى تُجتاز بوابات التحقق الخمس أو يقبلها المالك صراحةً.`,
    recommendationBeDefined: (threshold: string) => `${threshold} تسجيلًا مدفوعًا شهريًا`,
    recommendationBeUndefined: "لا يوجد حجم تعادل",
    colGate: "البوابة",
    colRequirement: "المتطلب",
    colStatus: "الحالة",
    appendixATitle: "الملحق أ · سجل الافتراضات",
    appendixAIntro:
      "كل رقم في هذا التقرير يتتبع إلى أحد هذه الافتراضات أو إلى حقيقة موثَّقة في الملحق ب. والثقة «منخفضة» تعني أن القيمة توضيحية حتى تُجتاز بوابتها.",
    colAssumptionId: "الرمز",
    colAssumption: "الافتراض",
    colAssumptionValue: "القيمة",
    colConfidence: "الثقة",
    confidenceMediumHigh: "متوسطة–مرتفعة",
    confidenceLowMedium: "منخفضة–متوسطة",
    colValidatedBy: "يتحقق منه",
    appendixBTitle: "الملحق ب · المصادر والمراجع",
    colSourceId: "الرمز",
    colSource: "المصدر",
    colSourceDate: "التاريخ",
    colSourceFacts: "الحقائق المستخدمة",
    appendixBNote:
      "تختلف تعريفات السوق باختلاف المصدر (التعليم الإلكتروني وحده مقابل تكنولوجيا التعليم الأوسع مقابل تكنولوجيا التعليم للمتعلمين المدفوعين مقابل التعلم الذكي)؛ ويعرض هذا التقرير النطاق، لا رقمًا واحدًا منتقى أبدًا. وتمارين المحاضرات منسوخة من Project_Management_Lectures.pdf وLecture_5.pdf وLecture_6.pdf؛ وتباينات حساب السبورة D1–D6 موثَّقة في المخطط الإصدار 1.1 §3.5، مع استخدام القيم المصحَّحة في كل موضع.",
    appendixCTitle: "الملحق ج · حالة التحقق",
    appendixCBody: (generated: string, updated: string, passed: number, total: number, riskGate: string, draftSentence: string) =>
      `المحركات الرياضية: TypeScript خالص، مختبَرة بمعزل عن الواجهة (مجموعات FIN / PM / LOC / NL؛ مع التحقق من مطابقة المصنف). وقد أُنشئت هذه اللقطة من حالة الدراسة الحية في ${generated}؛ وآخر تحديث للدراسة كان في ${updated}. وبوابات التحقق: ${passed} من ${total} تم اجتيازها أو قبولها. وبوابة المخاطر: ${riskGate}. ${draftSentence}`,
    appendixCDraft: "هذا المستند مسودة — الافتراضات غير مُتحقَّق منها.",
    appendixCComplete:
      "تم اجتياز جميع البوابات أو قبولها — رُفعت إشارة المسودة، وتظل التوصية مشروطة بالافتراضات الواردة في الملحق أ.",
    riskGatePassedWord: "تم اجتيازها",
    riskGateBlockedWord: "محظورة",
    appendixCNote:
      "الربح التشغيلي في هذا التقرير قبل الضرائب وقبل الإهلاك. ولا يُسمَّى أبدًا «صافي الربح». وعائد الاستثمار هو صافي عائد الاستثمار البسيط على الأفق المعلن البالغ 3 سنوات، مع عرض النسبة الإجمالية منفصلة.",
    printFooter: (scenario: string, generated: string, status: string) =>
      `سمارت أكاديمي — تقرير دراسة الجدوى · سيناريو ${scenario} · أُنشئ في ${generated} · ${status}`,
    printFooterDraft: "مسودة — الافتراضات غير مُتحقَّق منها",
    printFooterComplete: "اكتملت بوابات التحقق",
    snapshot: {
      gatePassed: (gateId: string) => `تم اجتيازها — البوابة ${gateId}`,
      gateAccepted: (gateId: string) => `قبلها المالك — البوابة ${gateId}`,
      gatePending: (gateId: string) => `معلَّقة — البوابة ${gateId}`,
      noGate: "لا توجد بوابة مسجلة",
      ownerSetStatus: "توضيحي — يحدده المالك، غير مُتحقَّق منه",
      separateBudgetStatus: "ميزانية منفصلة",
      assumptionLabels: {
        "A-01": "سعر الدورة",
        "A-02a": "حصة المدرّب",
        "A-02b": "الدعم والمواد",
        "A-03": "التكلفة التشغيلية الثابتة",
        "A-04": "التحاقات السنة الأولى المدفوعة",
        "A-05": "نمو الالتحاق",
        "A-07": "رسوم معالجة المدفوعات",
        "A-11": "المنفعة المالية لكل يوم يُوفَّر (ضغط المدة)",
        "A-12": "نظام إدارة تعلم مستضاف (بلا نفقات رأسمالية لنظام إدارة التعلم)",
        "A-13": "ميزانية بناء منصة الجدوى",
        "A-14": "استثمار الأعمال الأولي I₀",
      },
      assumptionValidatedBy: {
        "A-01": "البوابة G-4 (تجربة الطلب)",
        "A-02a": "البوابة G-1 (عروض أسعار المدرّبين)",
        "A-02b": "البوابة G-3 (خطة محتوى مسعَّرة)",
        "A-03": "البوابة G-3 (خطة محتوى مسعَّرة)",
        "A-04": "البوابة G-4 (تجربة الطلب)",
        "A-05": "البوابة G-4 (تجربة الطلب)",
        "A-07": "البوابة G-2 (تأكيد رسوم الدفع)",
        "A-11": "مدخل يحدده المالك (OD-09)",
        "A-12": "البوابة G-5 (المراجعة القانونية والضريبية)",
        "A-13": "ميزانية منفصلة — مستبعدة من كل رقم من أرقام عائد الاستثمار وفترة الاسترداد للأعمال",
        "A-14": "البوابة G-3 (خطة محتوى مسعَّرة)",
      },
      perEnrolmentValue: (value: string) => `${value} / تسجيل مدفوع`,
      perMonthValue: (value: string) => `${value} / شهريًا`,
      enrolmentsValue: (value: string) => `${value} / شهريًا`,
      growthValue: (growth2: string, growth3: string) => `السنة 2 +${growth2}%، والسنة 3 +${growth3}%`,
      feeValue: (pct: string, perEnrolment: string) => `${pct} من السعر (${perEnrolment} / تسجيل بالسعر الحالي)`,
      benefitPerDayValue: (value: string) => `${value} / يوم`,
      lmsValue: "يُطلق العمل على نظام إدارة تعلم مستضاف قائم؛ والاشتراك داخل التكلفة الثابتة",
      platformBudgetValue: (value: string) => `${value} — منفصلة عن استثمار الأعمال`,
      crossoverNote: (trips: string, cheaper: string, other: string) =>
        `نقطة تعادل حجم النقل: يتساوى الموقعان في التكلفة عند ${trips} رحلة شهريًا. ودونها يكون ${cheaper} أرخص؛ وفوقها يكون ${other} أرخص. وهذا متغير مختلف عن عبارة المخطط المعتمدة على التكلفة الثابتة وحدها («لا يوجد حجم تعادل — الموقع ب أرخص عند كل حجم»)، التي تستبعد النقل (النتيجة E-06).`,
      boardCrossoverNote:
        'كتبت السبورة "V = 17.44 م³" لنقطة التعادل. وهذه القيمة لا تُستنتج من معادلة السبورة نفسها (التباين D3)؛ ونقطة التعادل الدقيقة من معاملات السبورة هي 17,473 م³ (17,080 م³ بمعاملَي المحاضر المقرَّبَين 6.9 مقابل 4.9).',
    },
  },
};
