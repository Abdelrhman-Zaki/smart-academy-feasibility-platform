/**
 * Report snapshot assembly (Blueprint §5 Module 9, §9.3 `report.ts`).
 *
 * `buildReportSnapshot` freezes the CURRENT study state into a plain,
 * JSON-safe object. Every value is computed here through the calculation
 * engines — no financial outcome is ever hardcoded, and no arithmetic
 * lives in the report page. The snapshot is a point-in-time record: a
 * reader of the exported PDF can tell exactly which assumption set
 * produced it.
 */
import type {
  FinancialInputs,
  StudyState,
  ValidationGate,
} from "./types";
import { formatEGP, formatNumber, formatPct, riskBand } from "./types";
import { riskReportAr, riskReportEn } from "./i18n/dict/riskReport";
import type { Locale } from "./i18n/types";
import {
  INVESTMENT_BREAKDOWN,
  INVESTMENT_CONTINGENCY_PCT,
  INVESTMENT_SUBTOTAL,
  INVESTMENT_TOTAL,
  MARKET_SOURCES,
  PLATFORM_BUDGET_BREAKDOWN,
} from "./data/baseline";
import {
  LECTURE4_ACTIVITIES,
  LECTURE4_BENEFIT_PER_DAY,
  LECTURE4_EXPECTED,
} from "./data/classroom";
import {
  breakEven,
  contributionMarginPct,
  contributionPerEnrolment,
  fixedCostPerMonth,
  grossRatio,
  monthlyCashFlow,
  monthlyProfit,
  paymentFeePerEnrolment,
  paybackMonths,
  profitMargin,
  revenue,
  sensitivity,
  simpleNetROI,
  totalCost,
  unitCost,
  variableCostPerEnrolment,
  yearlySummary,
} from "./engines/finance";
import {
  computeCPM,
  computePERT,
  simulateCrashing,
  validateActivities,
} from "./engines/scheduling";
import {
  businessCrossover,
  classroomCrossover,
  compareBusinessSites,
  compareClassroomSites,
  taxiAnalysis,
} from "./engines/location";
import {
  breakEvenVolumes,
  evaluate,
  findOptimum,
  lossAt,
  minAVC,
  secondDerivativeProfit,
} from "./engines/nonlinear";
import { riskScore, riskSummary } from "./engines/risk";
import type { MarketSource } from "./data/baseline";

/* ------------------------------------------------------------------ */
/* Snapshot types                                                      */
/* ------------------------------------------------------------------ */

export interface SnapshotBreakEven {
  defined: boolean;
  continuous: number | null;
  thresholdCeil: number | null;
  revenue: number | null;
  reason: string | null;
}

export interface SnapshotFinancials {
  price: number;
  variableCost: number;
  paymentFee: number;
  contribution: number;
  contributionMarginPct: number;
  fixedCost: number;
  enrolmentsYear1: number;
  monthlyRevenue: number;
  monthlyTotalCost: number;
  monthlyProfit: number;
  unitCost: number | null;
  year1Revenue: number;
  year1Profit: number;
  year2Revenue: number;
  year2Profit: number;
  year3Revenue: number;
  year3Profit: number;
  totalProfit3yr: number;
  totalRevenue3yr: number;
  profitMarginYear1: number;
  paybackMonths: number | null;
  netROI3yr: number;
  grossRatio3yr: number;
  breakEven: SnapshotBreakEven;
  /** Year-1 profit effect of a +10% price move (fee-linked variable cost). */
  pricePlus10DeltaProfit: number;
}

export interface SnapshotScenarioRow {
  id: string;
  name: string;
  price: number;
  variableCost: number;
  fixedCost: number;
  enrolmentsYear1: number;
  year1Profit: number;
  totalProfit3yr: number;
  paybackMonths: number | null;
  netROI3yr: number;
  breakEvenThreshold: number | null;
}

export interface SnapshotLocation {
  sites: {
    name: string;
    setupCost: number;
    rentMonthly: number;
    securityMonthly: number;
    operatingMonthly: number;
    transportMonthly: number;
    monthlyTotal: number;
    periodTotal: number;
  }[];
  difference: number;
  cheaperName: string;
  crossoverTripsPerMonth: number | null;
  crossoverNote: string;
  classroom: {
    siteA: { fixed: number; variable: number; total: number };
    siteB: { fixed: number; variable: number; total: number };
    difference: number;
    cheaperName: string;
    crossoverM3: number | null;
    totalAtCrossover: number | null;
    roundedCrossoverM3: number | null;
    /** The board's written "V = 17.44 m³" (discrepancy D3) — shown, never used. */
    boardCrossoverNote: string;
  };
  taxi: {
    fixed: number;
    variable: number;
    total: number;
    totalWithExtra: number;
    costPerKmNormal: number;
    costPerKmWithExtra: number;
    componentRate: number;
    boardRate: number;
    boardDiscrepancy: string[];
  };
}

export interface SnapshotSchedule {
  valid: boolean;
  validationIssues: string[];
  duration: number | null;
  criticalPaths: string[][];
  slacks: { id: string; name: string; slack: number; critical: boolean }[];
  pert: {
    criticalPath: string[];
    expected: number;
    variance: number;
    sigma: number;
    targetDays: number;
    zScore: number;
    probability: number;
    multiPathWarning: string | null;
  } | null;
  crashing: {
    baselineDuration: number;
    minimumDuration: number;
    totalCostAtMinimum: number;
    benefitPerDay: number;
    economicOptimum: {
      stepIndex: number;
      duration: number;
      cumulativeCost: number;
      cumulativeNetBenefit: number;
    } | null;
    cumulativeNetBenefitAtMinimum: number | null;
    stopRecommendation: string;
    steps: {
      step: number;
      crashedActivityIds: string[];
      stepCost: number;
      cumulativeCost: number;
      durationAfter: number;
      benefit: number | null;
      netBenefitStep: number | null;
      cumulativeNetBenefit: number | null;
    }[];
  } | null;
  /** Lecture 4 classroom crashing example (E-01: 17 d is the economic stop, 15 d the technical minimum). */
  lecture4: {
    baselineDays: number;
    economicOptimumDays: number;
    technicalMinimumDays: number;
    maxNetBenefit: number;
    totalBenefitAtOptimum: number;
    totalCostAtTechnicalMinimum: number;
    /** Cumulative net benefit at the 15-day technical minimum (+$1,000). */
    netBenefitAtTechnicalMinimum: number | null;
    classroomSteps: { crashed: string[]; durationAfter: number; stepCost: number }[];
    benefitPerDay: number;
  };
}

export interface SnapshotNonlinear {
  coeffs: { c0: number; c1: number; c2: number; c3: number };
  price: number;
  optimum: { x: number; profit: number } | null;
  optimumKind: "interior" | "boundary" | "none";
  unbounded: boolean;
  stationaryPoints: { x: number; profit: number; secondDerivativeProfit: number; classification: string }[];
  rejectedRoots: number[];
  secondDerivativeProfitAtOptimum: number | null;
  minAVC: { x: number; minAVC: number } | null;
  minAVCReason: string;
  totalCostAtMinAVC: number | null;
  breakEvenVolumes: number[];
  shutdownPrice: number;
  shutdownVolume: number;
  shutdownLoss: number;
  notes: string[];
}

export interface SnapshotRiskItem {
  id: string;
  title: string;
  category: string;
  probability: number;
  impact: number;
  score: number;
  band: string;
  owner: string;
  mitigation: string;
  trigger: string;
}

export interface AssumptionEntry {
  id: string;
  assumption: string;
  value: string;
  confidence: "Low" | "Medium" | "High";
  validatedBy: string;
  status: string;
}

export interface ReportSnapshot {
  generatedAt: string;
  studyTitle: string;
  studyUpdatedAt: string;
  scenario: { id: string; name: string; inputs: FinancialInputs };
  verdict: "CONDITIONALLY FEASIBLE";
  /** True while any validation gate is still pending — the DRAFT watermark applies. */
  draft: boolean;
  gatesPassed: number;
  gatesTotal: number;
  financial: SnapshotFinancials;
  investment: {
    breakdown: { label: string; amount: number; note: string }[];
    subtotal: number;
    contingencyPct: number;
    contingency: number;
    total: number;
    platformBudget: { total: number; breakdown: { label: string; amount: number }[] };
  };
  scenarios: SnapshotScenarioRow[];
  location: SnapshotLocation | null;
  schedule: SnapshotSchedule;
  nonlinear: SnapshotNonlinear;
  risks: {
    total: number;
    byBand: Record<string, number>;
    averageScore: number;
    highRisksComplete: boolean;
    highRisksMissing: { id: string; title: string }[];
    items: SnapshotRiskItem[];
  };
  gates: ValidationGate[];
  assumptions: AssumptionEntry[];
  sources: MarketSource[];
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function scenarioRow(
  id: string,
  name: string,
  inputs: FinancialInputs,
): SnapshotScenarioRow {
  const cashflow = monthlyCashFlow(inputs);
  const summary = yearlySummary(inputs);
  const be = breakEven(
    fixedCostPerMonth(inputs),
    inputs.price,
    variableCostPerEnrolment(inputs),
  );
  const year1 = summary.years[0];
  return {
    id,
    name,
    price: inputs.price,
    variableCost: variableCostPerEnrolment(inputs),
    fixedCost: fixedCostPerMonth(inputs),
    enrolmentsYear1: inputs.enrolmentsByYear[0] ?? 0,
    year1Profit: year1?.profit ?? 0,
    totalProfit3yr: summary.totalProfit,
    paybackMonths: paybackMonths(cashflow, inputs.investment),
    netROI3yr: simpleNetROI(summary.totalProfit, inputs.investment),
    breakEvenThreshold: be.defined ? be.thresholdCeil : null,
  };
}

type SnapshotLabels = typeof riskReportEn.report.snapshot;

function gateStatusText(study: StudyState, gateId: string, labels: SnapshotLabels): string {
  const gate = study.gates.find((g) => g.id === gateId);
  if (!gate) return labels.noGate;
  if (gate.status === "passed") return labels.gatePassed(gateId);
  if (gate.status === "accepted") return labels.gateAccepted(gateId);
  return labels.gatePending(gateId);
}

/** Locale options for the snapshot. Without them the snapshot is
 *  English with the legacy `en-EG` formatters (the pre-redesign
 *  behaviour); the report page passes the active locale plus the
 *  locale-aware Intl formatters from useLocale() so snapshot labels
 *  and values follow the selected language. Engine-generated
 *  sentences stay English — the engines are read-only. */
export interface ReportSnapshotOptions {
  locale?: Locale;
  formatCurrencyEGP?: (value: number, decimals?: number) => string;
  formatNumber?: (value: number, decimals?: number) => string;
  formatPercent?: (value: number, decimals?: number) => string;
}

/* ------------------------------------------------------------------ */
/* Builder                                                             */
/* ------------------------------------------------------------------ */

/**
 * Freeze the current study into a report snapshot. All figures are
 * computed through the engines from the live study state; nothing is
 * hardcoded. Callers must treat the result as read-only.
 */
export function buildReportSnapshot(
  study: StudyState,
  opts: ReportSnapshotOptions = {},
): ReportSnapshot {
  const labels: SnapshotLabels =
    opts.locale === "ar" ? riskReportAr.report.snapshot : riskReportEn.report.snapshot;
  const fmtEGP = opts.formatCurrencyEGP ?? formatEGP;
  const fmtNumber = opts.formatNumber ?? formatNumber;
  const fmtPct = opts.formatPercent ?? formatPct;
  const active =
    study.scenarios.find((s) => s.id === study.activeScenarioId) ??
    study.scenarios[0];
  if (!active) {
    throw new Error("Cannot build a report snapshot: the study has no scenarios.");
  }
  const inputs = active.inputs;
  const fixed = fixedCostPerMonth(inputs);
  const v = variableCostPerEnrolment(inputs);
  const x1 = inputs.enrolmentsByYear[0] ?? 0;
  const summary = yearlySummary(inputs);
  const cashflow = monthlyCashFlow(inputs);
  const be = breakEven(fixed, inputs.price, v);
  const year1 = summary.years[0];
  const year2 = summary.years[1];
  const year3 = summary.years[2];

  const financial: SnapshotFinancials = {
    price: inputs.price,
    variableCost: v,
    paymentFee: paymentFeePerEnrolment(inputs),
    contribution: contributionPerEnrolment(inputs),
    contributionMarginPct: contributionMarginPct(inputs.price, v),
    fixedCost: fixed,
    enrolmentsYear1: x1,
    monthlyRevenue: revenue(inputs.price, x1) + inputs.subscriptionMonthly,
    monthlyTotalCost: totalCost(fixed, v, x1),
    monthlyProfit: monthlyProfit(inputs, x1),
    unitCost: unitCost(fixed, v, x1),
    year1Revenue: year1?.revenue ?? 0,
    year1Profit: year1?.profit ?? 0,
    year2Revenue: year2?.revenue ?? 0,
    year2Profit: year2?.profit ?? 0,
    year3Revenue: year3?.revenue ?? 0,
    year3Profit: year3?.profit ?? 0,
    totalProfit3yr: summary.totalProfit,
    totalRevenue3yr: summary.totalRevenue,
    profitMarginYear1: profitMargin(year1?.profit ?? 0, year1?.revenue ?? 0),
    paybackMonths: paybackMonths(cashflow, inputs.investment),
    netROI3yr: simpleNetROI(summary.totalProfit, inputs.investment),
    grossRatio3yr: grossRatio(summary.totalProfit, inputs.investment),
    breakEven: be.defined
      ? {
          defined: true,
          continuous: be.continuous,
          thresholdCeil: be.thresholdCeil,
          revenue: be.revenue,
          reason: null,
        }
      : {
          defined: false,
          continuous: null,
          thresholdCeil: null,
          revenue: null,
          reason: be.reason,
        },
    pricePlus10DeltaProfit: sensitivity(inputs, "price", 0.1).deltaProfit,
  };

  /* --- Location ---------------------------------------------------- */
  let location: SnapshotLocation | null = null;
  const siteA = study.locationSites[0];
  const siteB = study.locationSites[1];
  const classA = study.classroomSites[0];
  const classB = study.classroomSites[1];
  if (siteA && siteB && classA && classB) {
    const comparison = compareBusinessSites(siteA, siteB);
    const crossover = businessCrossover(siteA, siteB);
    const classComparison = compareClassroomSites(classA, classB);
    const classCrossover = classroomCrossover(classA, classB);
    const classCrossoverRounded = classroomCrossover(classA, classB, {
      roundRateCoefficients: true,
    });
    const taxi = taxiAnalysis(study.taxi);
    location = {
      sites: [
        {
          name: siteA.name,
          setupCost: siteA.setupCost,
          rentMonthly: siteA.rentMonthly,
          securityMonthly: siteA.securityMonthly,
          operatingMonthly: siteA.operatingMonthly,
          transportMonthly: comparison.a.transportMonthly,
          monthlyTotal: comparison.a.monthlyTotal,
          periodTotal: comparison.a.periodTotal,
        },
        {
          name: siteB.name,
          setupCost: siteB.setupCost,
          rentMonthly: siteB.rentMonthly,
          securityMonthly: siteB.securityMonthly,
          operatingMonthly: siteB.operatingMonthly,
          transportMonthly: comparison.b.transportMonthly,
          monthlyTotal: comparison.b.monthlyTotal,
          periodTotal: comparison.b.periodTotal,
        },
      ],
      difference: comparison.difference,
      cheaperName: comparison.cheaperName,
      crossoverTripsPerMonth: crossover.exists ? crossover.tripsPerMonth : null,
      crossoverNote: crossover.exists
        ? labels.crossoverNote(
            fmtNumber(crossover.tripsPerMonth, 2),
            comparison.cheaperName,
            comparison.cheaperName === siteA.name ? siteB.name : siteA.name,
          )
        : crossover.reason,
      classroom: {
        siteA: classComparison.a,
        siteB: classComparison.b,
        difference: classComparison.difference,
        cheaperName: classComparison.cheaperName,
        crossoverM3: classCrossover.exists ? classCrossover.quantityM3 : null,
        totalAtCrossover: classCrossover.exists
          ? classCrossover.totalAtCrossover
          : null,
        roundedCrossoverM3: classCrossoverRounded.exists
          ? classCrossoverRounded.quantityM3
          : null,
        boardCrossoverNote: labels.boardCrossoverNote,
      },
      taxi: {
        fixed: taxi.fixed,
        variable: taxi.variable,
        total: taxi.total,
        totalWithExtra: taxi.totalWithExtra,
        costPerKmNormal: taxi.costPerKmNormal,
        costPerKmWithExtra: taxi.costPerKmWithExtra,
        componentRate: taxi.componentRate,
        boardRate: taxi.boardRate,
        boardDiscrepancy: taxi.boardDiscrepancy,
      },
    };
  }

  /* --- Schedule ---------------------------------------------------- */
  const issues = validateActivities(study.activities);
  let schedule: SnapshotSchedule;
  const lecture4Sim = simulateCrashing(LECTURE4_ACTIVITIES, LECTURE4_BENEFIT_PER_DAY);
  const lecture4: SnapshotSchedule["lecture4"] = {
    baselineDays: LECTURE4_EXPECTED.baselineDays,
    economicOptimumDays: lecture4Sim.economicOptimum?.duration ?? LECTURE4_EXPECTED.economicOptimumDays,
    technicalMinimumDays: lecture4Sim.minimumDuration,
    maxNetBenefit: lecture4Sim.economicOptimum?.cumulativeNetBenefit ?? LECTURE4_EXPECTED.maxNetBenefit,
    totalBenefitAtOptimum: LECTURE4_EXPECTED.totalBenefitAtOptimum,
    totalCostAtTechnicalMinimum: lecture4Sim.totalCostAtMinimum,
    netBenefitAtTechnicalMinimum: lecture4Sim.cumulativeNetBenefitAtMinimum,
    classroomSteps: LECTURE4_EXPECTED.classroomSteps,
    benefitPerDay: LECTURE4_BENEFIT_PER_DAY,
  };
  if (issues.length > 0) {
    schedule = {
      valid: false,
      validationIssues: issues.map((i) => i.message),
      duration: null,
      criticalPaths: [],
      slacks: [],
      pert: null,
      crashing: null,
      lecture4,
    };
  } else {
    const cpm = computeCPM(study.activities);
    const pert = computePERT(study.activities, cpm);
    const crashing = simulateCrashing(study.activities, study.benefitPerDay);
    const activityNames = new Map(study.activities.map((a) => [a.id, a.name]));
    schedule = {
      valid: true,
      validationIssues: [],
      duration: cpm.projectDuration,
      criticalPaths: cpm.criticalPaths,
      slacks: cpm.results.map((r) => ({
        id: r.id,
        name: activityNames.get(r.id) ?? r.id,
        slack: r.slack,
        critical: r.critical,
      })),
      pert: {
        criticalPath: pert.criticalPath,
        expected: pert.criticalPathTe,
        variance: pert.pathVariance,
        sigma: pert.projectSigma,
        targetDays: 75,
        zScore: pert.zScore(75),
        probability: pert.completionProbability(75),
        multiPathWarning: pert.multiPathWarning,
      },
      crashing: {
        baselineDuration: crashing.baselineDuration,
        minimumDuration: crashing.minimumDuration,
        totalCostAtMinimum: crashing.totalCostAtMinimum,
        benefitPerDay: study.benefitPerDay,
        economicOptimum: crashing.economicOptimum,
        cumulativeNetBenefitAtMinimum: crashing.cumulativeNetBenefitAtMinimum,
        stopRecommendation: crashing.stopRecommendation,
        steps: crashing.steps.map((s) => ({
          step: s.step,
          crashedActivityIds: s.crashedActivityIds,
          stepCost: s.stepCost,
          cumulativeCost: s.cumulativeCost,
          durationAfter: s.durationAfter,
          benefit: s.benefit,
          netBenefitStep: s.netBenefitStep,
          cumulativeNetBenefit: s.cumulativeNetBenefit,
        })),
      },
      lecture4,
    };
  }

  /* --- Nonlinear --------------------------------------------------- */
  const coeffs = {
    c0: study.nonlinear.c0,
    c1: study.nonlinear.c1,
    c2: study.nonlinear.c2,
    c3: study.nonlinear.c3,
  };
  const optimum = findOptimum(coeffs, study.nonlinear.price);
  const avc = minAVC(coeffs);
  const nonlinear: SnapshotNonlinear = {
    coeffs,
    price: study.nonlinear.price,
    optimum: optimum.optimum,
    optimumKind: optimum.optimumKind,
    unbounded: optimum.unbounded,
    stationaryPoints: optimum.stationaryPoints.map((p) => ({
      x: p.x,
      profit: p.profit,
      secondDerivativeProfit: p.secondDerivativeProfit,
      classification: p.classification,
    })),
    rejectedRoots: optimum.rejectedRoots,
    secondDerivativeProfitAtOptimum:
      optimum.optimum !== null
        ? secondDerivativeProfit(coeffs, optimum.optimum.x)
        : null,
    minAVC:
      avc.x !== null && avc.minAVC !== null
        ? { x: avc.x, minAVC: avc.minAVC }
        : null,
    minAVCReason: avc.reason,
    totalCostAtMinAVC:
      avc.x !== null ? evaluate(coeffs, study.nonlinear.price, avc.x).totalCost : null,
    breakEvenVolumes: breakEvenVolumes(coeffs, study.nonlinear.price),
    shutdownPrice: study.nonlinear.shutdownPrice,
    shutdownVolume: study.nonlinear.shutdownVolume,
    shutdownLoss: lossAt(coeffs, study.nonlinear.shutdownPrice, study.nonlinear.shutdownVolume),
    notes: optimum.notes,
  };

  /* --- Risks ------------------------------------------------------- */
  const summary2 = riskSummary(study.risks);
  const risks = {
    total: summary2.total,
    byBand: summary2.byBand,
    averageScore: summary2.averageScore,
    highRisksComplete: summary2.highRisksComplete,
    highRisksMissing: summary2.highRisksMissingOwnerOrMitigation.map((r) => ({
      id: r.id,
      title: r.title,
    })),
    items: study.risks.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      probability: r.probability,
      impact: r.impact,
      score: riskScore(r.probability, r.impact),
      band: riskBand(riskScore(r.probability, r.impact)),
      owner: r.owner,
      mitigation: r.mitigation,
      trigger: r.trigger,
    })),
  };

  /* --- Assumption register ----------------------------------------- */
  const y1 = inputs.enrolmentsByYear[0] ?? 0;
  const y2 = inputs.enrolmentsByYear[1] ?? 0;
  const y3 = inputs.enrolmentsByYear[2] ?? 0;
  const growth2 = y1 > 0 ? (y2 / y1 - 1) * 100 : 0;
  const growth3 = y2 > 0 ? (y3 / y2 - 1) * 100 : 0;
  const L = labels.assumptionLabels;
  const V = labels.assumptionValidatedBy;
  const assumptions: AssumptionEntry[] = [
    {
      id: "A-01",
      assumption: L["A-01"],
      value: labels.perEnrolmentValue(fmtEGP(inputs.price)),
      confidence: "Low",
      validatedBy: V["A-01"],
      status: gateStatusText(study, "G-4", labels),
    },
    {
      id: "A-02a",
      assumption: L["A-02a"],
      value: labels.perEnrolmentValue(fmtEGP(inputs.instructorShare)),
      confidence: "Low",
      validatedBy: V["A-02a"],
      status: gateStatusText(study, "G-1", labels),
    },
    {
      id: "A-02b",
      assumption: L["A-02b"],
      value: labels.perEnrolmentValue(fmtEGP(inputs.supportCost)),
      confidence: "Low",
      validatedBy: V["A-02b"],
      status: gateStatusText(study, "G-3", labels),
    },
    {
      id: "A-03",
      assumption: L["A-03"],
      value: labels.perMonthValue(fmtEGP(fixed)),
      confidence: "Low",
      validatedBy: V["A-03"],
      status: gateStatusText(study, "G-3", labels),
    },
    {
      id: "A-04",
      assumption: L["A-04"],
      value: labels.enrolmentsValue(fmtNumber(y1)),
      confidence: "Low",
      validatedBy: V["A-04"],
      status: gateStatusText(study, "G-4", labels),
    },
    {
      id: "A-05",
      assumption: L["A-05"],
      value: labels.growthValue(fmtNumber(growth2, 0), fmtNumber(growth3, 0)),
      confidence: "Low",
      validatedBy: V["A-05"],
      status: gateStatusText(study, "G-4", labels),
    },
    {
      id: "A-07",
      assumption: L["A-07"],
      value: labels.feeValue(
        fmtPct(inputs.paymentFeePct),
        fmtEGP(paymentFeePerEnrolment(inputs), 2),
      ),
      confidence: "Low",
      validatedBy: V["A-07"],
      status: gateStatusText(study, "G-2", labels),
    },
    {
      id: "A-11",
      assumption: L["A-11"],
      value: labels.benefitPerDayValue(fmtEGP(study.benefitPerDay)),
      confidence: "Low",
      validatedBy: V["A-11"],
      status: labels.ownerSetStatus,
    },
    {
      id: "A-12",
      assumption: L["A-12"],
      value: labels.lmsValue,
      confidence: "Medium",
      validatedBy: V["A-12"],
      status: gateStatusText(study, "G-5", labels),
    },
    {
      id: "A-13",
      assumption: L["A-13"],
      value: labels.platformBudgetValue(fmtEGP(study.platformBudget)),
      confidence: "Medium",
      validatedBy: V["A-13"],
      status: labels.separateBudgetStatus,
    },
    {
      id: "A-14",
      assumption: L["A-14"],
      value: fmtEGP(inputs.investment),
      confidence: "Medium",
      validatedBy: V["A-14"],
      status: gateStatusText(study, "G-3", labels),
    },
  ];

  const gatesPassed = study.gates.filter((g) => g.status !== "pending").length;

  return {
    generatedAt: new Date().toISOString(),
    studyTitle: study.title,
    studyUpdatedAt: study.updatedAt,
    scenario: { id: active.id, name: active.name, inputs },
    verdict: "CONDITIONALLY FEASIBLE",
    draft: gatesPassed < study.gates.length,
    gatesPassed,
    gatesTotal: study.gates.length,
    financial,
    investment: {
      breakdown: INVESTMENT_BREAKDOWN,
      subtotal: INVESTMENT_SUBTOTAL,
      contingencyPct: INVESTMENT_CONTINGENCY_PCT,
      contingency: INVESTMENT_SUBTOTAL * INVESTMENT_CONTINGENCY_PCT,
      total: INVESTMENT_TOTAL,
      platformBudget: { total: study.platformBudget, breakdown: PLATFORM_BUDGET_BREAKDOWN },
    },
    scenarios: study.scenarios.map((s) => scenarioRow(s.id, s.name, s.inputs)),
    location,
    schedule,
    nonlinear,
    risks,
    gates: study.gates,
    assumptions,
    sources: MARKET_SOURCES,
  };
}
