/**
 * Financial calculation engine — Smart Academy feasibility model.
 *
 * Pure functions only; no React, no browser APIs. Money is kept at full
 * precision internally; rounding happens only in `round2` / `roundMoney`
 * display helpers. All formulas follow Blueprint v1.1 §3.1 and the
 * corrected v1.1 workbook (Inputs / Monthly Model / Projections /
 * Scenarios sheets). Test IDs: FIN-01..FIN-27 (workbook Checks sheet).
 */
import type { FinancialInputs } from "../types";

/** One typed field-level validation error. */
export interface FieldError {
  field: string;
  message: string;
}

/** Round to 2 decimal places for display only — never used inside a formula. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Round to whole currency units for display only. */
export function roundMoney(value: number): number {
  return Math.round(value);
}

/**
 * Total fixed cost per month: F = fixedStaff + hosting + marketing + admin
 * + otherFixed. (Workbook Inputs B10; Base/Conservative F = 96,000,
 * Optimistic F = 102,000.) Test IDs: FIN-03, FIN-08.
 */
export function fixedCostPerMonth(inputs: FinancialInputs): number {
  return (
    inputs.fixedStaff +
    inputs.hosting +
    inputs.marketing +
    inputs.admin +
    inputs.otherFixed
  );
}

/**
 * Payment processing fee per paid enrolment: fee = paymentFeePct × price.
 * The fee is DYNAMIC — it follows the price. Test IDs: FIN-04..FIN-06.
 */
export function paymentFeePerEnrolment(inputs: FinancialInputs): number {
  return inputs.paymentFeePct * inputs.price;
}

/**
 * Variable cost per paid enrolment: v = instructorShare + supportCost +
 * paymentFeePct × price. Base: 180 + 44 + 0.03 × 1200 = 260.
 * Test IDs: FIN-04, FIN-05, FIN-06.
 */
export function variableCostPerEnrolment(inputs: FinancialInputs): number {
  return inputs.instructorShare + inputs.supportCost + paymentFeePerEnrolment(inputs);
}

/**
 * Contribution per paid enrolment: contribution = price − v.
 * Base: 1200 − 260 = 940. Test IDs: FIN-03, FIN-07.
 */
export function contributionPerEnrolment(inputs: FinancialInputs): number {
  return inputs.price - variableCostPerEnrolment(inputs);
}

/** Contribution margin as a fraction of price: (price − v) / price. */
export function contributionMarginPct(price: number, variableCost: number): number {
  if (price === 0) return 0;
  return (price - variableCost) / price;
}

/**
 * Total operating cost: C(x) = F + v·x. Test ID: FIN-01 (x=220 → 153,200).
 */
export function totalCost(fixedCost: number, variableCost: number, enrolments: number): number {
  return fixedCost + variableCost * enrolments;
}

/** Revenue: R(x) = price × x. */
export function revenue(price: number, enrolments: number): number {
  return price * enrolments;
}

/**
 * Operating profit (pre-tax, pre-depreciation — NEVER labelled "net
 * profit"): profit = R(x) − C(x). Test ID: FIN-03 (x=50 → −49,000;
 * x=220 → +110,800).
 */
export function operatingProfit(
  price: number,
  fixedCost: number,
  variableCost: number,
  enrolments: number,
): number {
  return revenue(price, enrolments) - totalCost(fixedCost, variableCost, enrolments);
}

/**
 * Monthly operating profit for a full assumption set at a given volume.
 * Convenience wrapper over `operatingProfit`.
 */
export function monthlyProfit(inputs: FinancialInputs, enrolments: number): number {
  return operatingProfit(
    inputs.price,
    fixedCostPerMonth(inputs),
    variableCostPerEnrolment(inputs),
    enrolments,
  );
}

/**
 * Unit cost: UC = C(x) / x. Returns null at x = 0 (never Infinity and
 * never a division error — the workbook shows "— (no units)").
 * Test IDs: FIN-02 (x=220 → 696.36), FIN-08 (x=0 → null).
 */
export function unitCost(
  fixedCost: number,
  variableCost: number,
  enrolments: number,
): number | null {
  if (enrolments === 0) return null;
  return totalCost(fixedCost, variableCost, enrolments) / enrolments;
}

/**
 * Marginal cost in the linear model: MC = v (constant — the platform must
 * say so explicitly and must not present MC as varying). Blueprint §3.3.
 */
export function marginalCost(inputs: FinancialInputs): number {
  return variableCostPerEnrolment(inputs);
}

/** Break-even result: defined, or undefined with a human-readable reason. */
export type BreakEvenResult =
  | {
      defined: true;
      /** Continuous break-even: BEP = F / (price − v), e.g. 102.13. */
      continuous: number;
      /** Operational whole-enrolment threshold: ceil(continuous), e.g. 103. */
      thresholdCeil: number;
      /** Break-even revenue: continuous × price, e.g. 122,553. */
      revenue: number;
    }
  | { defined: false; reason: string };

/**
 * Break-even enrolments: BEP = F / (price − v). The continuous value and
 * the operational whole-enrolment threshold (ceil) are reported separately.
 * When contribution ≤ 0 there is no ordinary positive break-even.
 * Test ID: FIN-07 (continuous 102.13, threshold 103, revenue 122,553);
 * FIN-22 (P=1000 → 129), FIN-23 (P=900 → 148).
 */
export function breakEven(
  fixedCost: number,
  price: number,
  variableCost: number,
): BreakEvenResult {
  const contribution = price - variableCost;
  if (contribution <= 0) {
    return {
      defined: false,
      reason:
        contribution === 0
          ? "Price equals variable cost, so every enrolment contributes nothing toward fixed cost — there is no break-even volume."
          : "Price is below variable cost, so every enrolment loses money — there is no break-even volume. Raise the price above the variable cost per enrolment.",
    };
  }
  const continuous = fixedCost / contribution;
  return {
    defined: true,
    continuous,
    thresholdCeil: Math.ceil(continuous),
    revenue: continuous * price,
  };
}

/** One month of the 36-month cash-flow projection. */
export interface CashFlowMonth {
  /** 1-based month number (1..36). */
  month: number;
  /** Paid enrolments in this month (may be fractional in ramp mode). */
  enrolments: number;
  revenue: number;
  variableCost: number;
  fixedCost: number;
  /** Monthly operating profit (revenue − total cost). */
  profit: number;
  /** Cumulative cash including the Month-0 investment outflow. */
  cumulativeCash: number;
}

/**
 * Paid enrolments in a given month (1-based). In "yearly" mode the volume
 * is piecewise-constant from enrolmentsByYear; in "ramp" mode it grows
 * geometrically: rampStart × (1 + monthlyGrowthPct)^(m−1).
 */
export function enrolmentsInMonth(inputs: FinancialInputs, month: number): number {
  if (inputs.enrolmentMode === "ramp") {
    return inputs.rampStart * Math.pow(1 + inputs.monthlyGrowthPct, month - 1);
  }
  const yearIndex = Math.min(2, Math.floor((month - 1) / 12));
  const enrolments = inputs.enrolmentsByYear[yearIndex];
  return enrolments === undefined ? 0 : enrolments;
}

/**
 * 36-month cash-flow array. Month 0 is the investment outflow (I0); each
 * month's cumulative cash starts at −I0. Optional subscription revenue is
 * added to monthly revenue. Test IDs: FIN-08..FIN-12.
 */
export function monthlyCashFlow(inputs: FinancialInputs): CashFlowMonth[] {
  const fixed = fixedCostPerMonth(inputs);
  const v = variableCostPerEnrolment(inputs);
  const months: CashFlowMonth[] = [];
  let cumulative = -inputs.investment;
  for (let m = 1; m <= 36; m++) {
    const x = enrolmentsInMonth(inputs, m);
    const rev = revenue(inputs.price, x) + inputs.subscriptionMonthly;
    const variable = v * x;
    const profit = rev - (fixed + variable);
    cumulative += profit;
    months.push({
      month: m,
      enrolments: x,
      revenue: rev,
      variableCost: variable,
      fixedCost: fixed,
      profit,
      cumulativeCash: cumulative,
    });
  }
  return months;
}

/** One year of the 3-year summary, aggregated from the monthly cash flow. */
export interface YearlySummaryRow {
  year: number;
  /** Average paid enrolments / month in the year. */
  enrolmentsPerMonth: number;
  revenue: number;
  variableCost: number;
  fixedCost: number;
  totalCost: number;
  profit: number;
  cumulativeProfit: number;
}

export interface YearlySummary {
  years: YearlySummaryRow[];
  totalRevenue: number;
  totalVariableCost: number;
  totalFixedCost: number;
  totalCost: number;
  /** 3-year operating profit. Base: 7,959,360. Test ID: FIN-09. */
  totalProfit: number;
}

/**
 * 3-year summary aggregated from `monthlyCashFlow` (single source of
 * truth — the yearly figures can never drift from the monthly ones).
 * Test IDs: FIN-08 (Y1 profit 1,329,600), FIN-09 (3-yr 7,959,360).
 */
export function yearlySummary(inputs: FinancialInputs): YearlySummary {
  const months = monthlyCashFlow(inputs);
  const years: YearlySummaryRow[] = [];
  let cumulativeProfit = 0;
  for (let y = 0; y < 3; y++) {
    const slice = months.slice(y * 12, y * 12 + 12);
    const revenueTotal = slice.reduce((s, m) => s + m.revenue, 0);
    const variableTotal = slice.reduce((s, m) => s + m.variableCost, 0);
    const fixedTotal = slice.reduce((s, m) => s + m.fixedCost, 0);
    const profit = slice.reduce((s, m) => s + m.profit, 0);
    cumulativeProfit += profit;
    const enrolmentsTotal = slice.reduce((s, m) => s + m.enrolments, 0);
    years.push({
      year: y + 1,
      enrolmentsPerMonth: enrolmentsTotal / 12,
      revenue: revenueTotal,
      variableCost: variableTotal,
      fixedCost: fixedTotal,
      totalCost: variableTotal + fixedTotal,
      profit,
      cumulativeProfit,
    });
  }
  return {
    years,
    totalRevenue: years.reduce((s, r) => s + r.revenue, 0),
    totalVariableCost: years.reduce((s, r) => s + r.variableCost, 0),
    totalFixedCost: years.reduce((s, r) => s + r.fixedCost, 0),
    totalCost: years.reduce((s, r) => s + r.totalCost, 0),
    totalProfit: years.reduce((s, r) => s + r.profit, 0),
  };
}

/**
 * Payback period in months from a monthly cash-flow array and the initial
 * investment. Month 0 is the outflow; the payback month is the first month
 * whose cumulative cash is ≥ 0, interpolated within that month using that
 * month's profit. Returns null when the investment is not recovered within
 * the projection horizon. Test IDs: FIN-10 (Base 7.45), FIN-11
 * (Conservative 18.72), FIN-12 (Optimistic 4.24).
 */
export function paybackMonths(
  cashflow: readonly CashFlowMonth[],
  investment: number,
): number | null {
  if (investment <= 0) return 0;
  let cumulative = -investment;
  for (const m of cashflow) {
    const before = cumulative;
    cumulative += m.profit;
    if (cumulative >= 0 && m.profit > 0) {
      return m.month - 1 + -before / m.profit;
    }
  }
  return null;
}

/**
 * Simple net ROI over the horizon: (totalProfit − investment) / investment.
 * Base 3-yr: (7,959,360 − 825,000) / 825,000 = 8.6477 → 864.8%.
 * Test IDs: FIN-13, FIN-15, FIN-16.
 */
export function simpleNetROI(totalProfit: number, investment: number): number {
  if (investment === 0) return Number.NaN;
  return (totalProfit - investment) / investment;
}

/**
 * Cumulative operating-profit-to-investment (gross) ratio:
 * totalProfit / investment. Base 3-yr: 9.6477 → 964.8%. This is NOT net
 * ROI and must be labelled separately. Test ID: FIN-14.
 */
export function grossRatio(totalProfit: number, investment: number): number {
  if (investment === 0) return Number.NaN;
  return totalProfit / investment;
}

/** Profit margin: operating profit / revenue (0 when revenue is 0). */
export function profitMargin(profit: number, revenueAmount: number): number {
  if (revenueAmount === 0) return 0;
  return profit / revenueAmount;
}

export type SensitivityVariable = "price" | "volume" | "fixed" | "variable" | "fee";

export interface SensitivityResult {
  variable: SensitivityVariable;
  /** Relative change applied, as a fraction (0.1 = +10%). */
  deltaPct: number;
  baselineYear1Profit: number;
  newYear1Profit: number;
  /** Change in Year-1 profit (new − baseline). */
  deltaProfit: number;
  /** Change in Year-1 profit as a fraction of baseline profit. */
  deltaProfitPct: number;
}

/**
 * One-variable-at-a-time Year-1 profit sensitivity. Each variable is moved
 * alone by `deltaPct` (fraction, e.g. 0.1 = +10%) while every other input
 * is held at baseline. Price changes re-derive the fee-linked variable
 * cost; "variable" scales the whole derived v; "fee" scales only the
 * payment-fee rate. Test IDs: FIN-17 (price +10% → +307,296),
 * FIN-18 (price −10% → −307,296), FIN-19 (volume +10% → +248,160),
 * FIN-20 (fixed +10% → −115,200), FIN-21 (variable +10% → −68,640).
 */
export function sensitivity(
  inputs: FinancialInputs,
  variable: SensitivityVariable,
  deltaPct: number,
): SensitivityResult {
  const fixed = fixedCostPerMonth(inputs);
  const v = variableCostPerEnrolment(inputs);
  const x = inputs.enrolmentsByYear[0] ?? 0;
  const year1Profit = (price: number, variableCost: number, fixedCost: number, enrolments: number): number =>
    12 * operatingProfit(price, fixedCost, variableCost, enrolments);
  const baseline = year1Profit(inputs.price, v, fixed, x);

  let changed: number;
  switch (variable) {
    case "price": {
      const newPrice = inputs.price * (1 + deltaPct);
      const newV =
        inputs.instructorShare + inputs.supportCost + inputs.paymentFeePct * newPrice;
      changed = year1Profit(newPrice, newV, fixed, x);
      break;
    }
    case "volume":
      changed = year1Profit(inputs.price, v, fixed, x * (1 + deltaPct));
      break;
    case "fixed":
      changed = year1Profit(inputs.price, v, fixed * (1 + deltaPct), x);
      break;
    case "variable":
      changed = year1Profit(inputs.price, v * (1 + deltaPct), fixed, x);
      break;
    case "fee": {
      const newV =
        inputs.instructorShare +
        inputs.supportCost +
        inputs.paymentFeePct * (1 + deltaPct) * inputs.price;
      changed = year1Profit(inputs.price, newV, fixed, x);
      break;
    }
  }
  return {
    variable,
    deltaPct,
    baselineYear1Profit: baseline,
    newYear1Profit: changed,
    deltaProfit: changed - baseline,
    deltaProfitPct: baseline === 0 ? 0 : (changed - baseline) / baseline,
  };
}

/**
 * Validate a financial assumption set. Rejects negative prices/costs,
 * a payment-fee rate outside 0..1, negative enrolments/investment and
 * non-finite values. Returns an empty array when the inputs are valid.
 * Test IDs: FIN (invalid negative values).
 */
export function validateFinancialInputs(inputs: FinancialInputs): FieldError[] {
  const errors: FieldError[] = [];
  const checkNumber = (field: string, value: number, label: string): void => {
    if (!Number.isFinite(value)) {
      errors.push({ field, message: `${label} must be a finite number.` });
    }
  };
  const checkNonNegative = (field: string, value: number, label: string): void => {
    checkNumber(field, value, label);
    if (Number.isFinite(value) && value < 0) {
      errors.push({ field, message: `${label} cannot be negative.` });
    }
  };

  checkNonNegative("price", inputs.price, "Course price");
  checkNonNegative("instructorShare", inputs.instructorShare, "Instructor share per enrolment");
  checkNonNegative("supportCost", inputs.supportCost, "Support and material cost per enrolment");
  checkNumber("paymentFeePct", inputs.paymentFeePct, "Payment fee percentage");
  if (Number.isFinite(inputs.paymentFeePct) && (inputs.paymentFeePct < 0 || inputs.paymentFeePct > 1)) {
    errors.push({
      field: "paymentFeePct",
      message: "Payment fee percentage must be between 0% and 100% (0 to 1 as a fraction).",
    });
  }
  checkNonNegative("fixedStaff", inputs.fixedStaff, "Fixed staff salaries");
  checkNonNegative("hosting", inputs.hosting, "Hosting cost");
  checkNonNegative("marketing", inputs.marketing, "Marketing cost");
  checkNonNegative("admin", inputs.admin, "Administrative cost");
  checkNonNegative("otherFixed", inputs.otherFixed, "Other fixed cost");
  checkNonNegative("investment", inputs.investment, "Initial business investment");
  checkNonNegative("subscriptionMonthly", inputs.subscriptionMonthly, "Subscription revenue");
  checkNonNegative("rampStart", inputs.rampStart, "Ramp start enrolments");
  checkNumber("monthlyGrowthPct", inputs.monthlyGrowthPct, "Monthly growth percentage");
  if (Number.isFinite(inputs.monthlyGrowthPct) && inputs.monthlyGrowthPct < -1) {
    errors.push({
      field: "monthlyGrowthPct",
      message: "Monthly growth cannot be below −100%, otherwise enrolments would turn negative.",
    });
  }
  inputs.enrolmentsByYear.forEach((value, index) => {
    checkNonNegative(
      `enrolmentsByYear.${index}`,
      value,
      `Year ${index + 1} paid enrolments per month`,
    );
  });
  return errors;
}
