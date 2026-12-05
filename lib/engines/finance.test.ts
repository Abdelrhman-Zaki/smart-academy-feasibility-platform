/**
 * Finance engine tests — Blueprint v1.1 §10, FIN-01..FIN-27 (workbook
 * Checks sheet) plus edge cases. Every expected value is taken from the
 * v1.1 workbook / validation report.
 */
import { describe, expect, it } from "vitest";
import { BASELINE_SCENARIOS, INVESTMENT_TOTAL, PLATFORM_BUDGET } from "../data/baseline";
import {
  breakEven,
  contributionMarginPct,
  contributionPerEnrolment,
  enrolmentsInMonth,
  fixedCostPerMonth,
  grossRatio,
  marginalCost,
  monthlyCashFlow,
  monthlyProfit,
  operatingProfit,
  paybackMonths,
  paymentFeePerEnrolment,
  profitMargin,
  round2,
  roundMoney,
  sensitivity,
  simpleNetROI,
  totalCost,
  unitCost,
  validateFinancialInputs,
  variableCostPerEnrolment,
  yearlySummary,
} from "./finance";

const conservative = BASELINE_SCENARIOS[0]?.inputs;
const base = BASELINE_SCENARIOS[1]?.inputs;
const optimistic = BASELINE_SCENARIOS[2]?.inputs;

if (!conservative || !base || !optimistic) {
  throw new Error("Baseline scenarios missing");
}

describe("variable cost — fee-linked (FIN-04..FIN-06)", () => {
  it("Base v = 180 + 44 + 3% × 1200 = 260", () => {
    expect(variableCostPerEnrolment(base)).toBe(260);
    expect(paymentFeePerEnrolment(base)).toBe(36);
  });
  it("Conservative v = 257 at P = 1100", () => {
    expect(variableCostPerEnrolment(conservative)).toBe(257);
  });
  it("Optimistic v = 261.5 at P = 1250", () => {
    expect(variableCostPerEnrolment(optimistic)).toBe(261.5);
  });
  it("payment fee follows the price dynamically", () => {
    const repriced = { ...base, price: 1000 };
    expect(paymentFeePerEnrolment(repriced)).toBe(30);
    expect(variableCostPerEnrolment(repriced)).toBe(254);
  });
  it("contribution Base = 940; margin = 940/1200", () => {
    expect(contributionPerEnrolment(base)).toBe(940);
    expect(contributionMarginPct(1200, 260)).toBeCloseTo(0.7833, 4);
  });
});

describe("monthly model (FIN-01..FIN-03, FIN-08)", () => {
  it("FIN-01 total cost at x=220 is 153,200", () => {
    expect(totalCost(96000, 260, 220)).toBe(153200);
  });
  it("FIN-02 unit cost at x=220 is 696.36", () => {
    expect(unitCost(96000, 260, 220)).toBeCloseTo(696.36, 2);
  });
  it("FIN-03 profit at x=50 is −49,000; at x=220 is +110,800", () => {
    expect(operatingProfit(1200, 96000, 260, 50)).toBe(-49000);
    expect(operatingProfit(1200, 96000, 260, 220)).toBe(110800);
    expect(monthlyProfit(base, 220)).toBe(110800);
  });
  it("FIN-08 x=0 → profit −96,000 and unit cost null (never Infinity)", () => {
    expect(operatingProfit(1200, 96000, 260, 0)).toBe(-96000);
    expect(unitCost(96000, 260, 0)).toBeNull();
  });
  it("marginal cost equals variable cost in the linear model", () => {
    expect(marginalCost(base)).toBe(260);
  });
  it("fixed cost split sums to the approved totals", () => {
    expect(fixedCostPerMonth(base)).toBe(96000);
    expect(fixedCostPerMonth(conservative)).toBe(96000);
    expect(fixedCostPerMonth(optimistic)).toBe(102000);
  });
});

describe("break-even (FIN-07, FIN-22, FIN-23)", () => {
  it("Base: continuous 102.13, threshold 103, revenue 122,553", () => {
    const be = breakEven(96000, 1200, 260);
    expect(be.defined).toBe(true);
    if (be.defined) {
      expect(be.continuous).toBeCloseTo(102.13, 2);
      expect(be.thresholdCeil).toBe(103);
      expect(be.revenue).toBeCloseTo(122553, 0);
    }
  });
  it("P=1000 → threshold 129; P=900 → 148; P=1500 → 78", () => {
    const at = (price: number): number => {
      const v = 180 + 44 + 0.03 * price;
      const be = breakEven(96000, price, v);
      if (!be.defined) throw new Error("expected a defined break-even");
      return be.thresholdCeil;
    };
    expect(at(1000)).toBe(129);
    expect(at(900)).toBe(148);
    expect(at(1500)).toBe(78);
  });
  it("zero contribution → no break-even, with a reason", () => {
    const be = breakEven(96000, 260, 260);
    expect(be.defined).toBe(false);
    if (!be.defined) expect(be.reason).toMatch(/equals variable cost/);
  });
  it("negative contribution → no break-even, with a reason", () => {
    const be = breakEven(96000, 200, 260);
    expect(be.defined).toBe(false);
    if (!be.defined) expect(be.reason).toMatch(/below variable cost/);
  });
});

describe("36-month cash flow, yearly summary, payback, ROI", () => {
  it("monthlyCashFlow has 36 months starting at −I0", () => {
    const cf = monthlyCashFlow(base);
    expect(cf).toHaveLength(36);
    expect(cf[0]?.month).toBe(1);
    expect(cf[0]?.enrolments).toBe(220);
    expect(cf[0]?.profit).toBe(110800);
    expect(cf[0]?.cumulativeCash).toBe(-825000 + 110800);
    expect(cf[11]?.cumulativeCash).toBe(-825000 + 1329600);
    expect(cf[35]?.cumulativeCash).toBe(-825000 + 7959360);
  });
  it("FIN-08 Base Y1 profit 1,329,600; FIN-09 3-yr profit 7,959,360", () => {
    const summary = yearlySummary(base);
    expect(summary.years[0]?.profit).toBe(1329600);
    expect(summary.years[1]?.profit).toBe(2570400);
    expect(summary.years[2]?.profit).toBe(4059360);
    expect(summary.totalProfit).toBe(7959360);
  });
  it("Conservative Y1 365,400 and 3-yr 2,502,324; Optimistic Y1 2,334,600 and 3-yr 14,121,000", () => {
    expect(yearlySummary(conservative).years[0]?.profit).toBe(365400);
    expect(yearlySummary(conservative).totalProfit).toBe(2502324);
    expect(yearlySummary(optimistic).years[0]?.profit).toBe(2334600);
    expect(yearlySummary(optimistic).totalProfit).toBe(14121000);
  });
  it("FIN-10 Base payback 7.45 months", () => {
    expect(paybackMonths(monthlyCashFlow(base), 825000)).toBeCloseTo(7.45, 2);
  });
  it("FIN-11 Conservative payback 18.72 months", () => {
    expect(paybackMonths(monthlyCashFlow(conservative), 825000)).toBeCloseTo(18.72, 2);
  });
  it("FIN-12 Optimistic payback 4.24 months", () => {
    expect(paybackMonths(monthlyCashFlow(optimistic), 825000)).toBeCloseTo(4.24, 2);
  });
  it("payback is null when the investment is never recovered", () => {
    const losing = { ...base, enrolmentsByYear: [50, 50, 50] as [number, number, number] };
    expect(paybackMonths(monthlyCashFlow(losing), 825000)).toBeNull();
  });
  it("FIN-13/14 Base net ROI 864.8% and gross ratio 964.8%", () => {
    expect(simpleNetROI(7959360, 825000)).toBeCloseTo(8.6477, 4);
    expect(grossRatio(7959360, 825000)).toBeCloseTo(9.6477, 4);
  });
  it("FIN-15 Conservative net ROI 203.3%; FIN-16 Optimistic 1611.6%", () => {
    // Exact Conservative net ROI is 2.03312; the workbook Checks row FIN-15
    // states 2.0333 with a 0.001 tolerance (203.3% either way).
    expect(simpleNetROI(2502324, 825000)).toBeCloseTo(2.0333, 3);
    expect(simpleNetROI(14121000, 825000)).toBeCloseTo(16.116, 3);
  });
  it("profit margin is 0 at zero revenue and correct otherwise", () => {
    expect(profitMargin(0, 0)).toBe(0);
    expect(profitMargin(110800, 264000)).toBeCloseTo(0.4197, 4);
  });
});

describe("investment separation (FIN-24..FIN-27)", () => {
  it("business I0 is 825,000 and the platform budget is separate at 420,000", () => {
    expect(INVESTMENT_TOTAL).toBe(825000);
    expect(PLATFORM_BUDGET).toBe(420000);
    expect(base.investment).toBe(825000);
  });
  it("cash flow is charged the business investment only, never the platform budget", () => {
    const cf = monthlyCashFlow(base);
    expect(cf[0]?.cumulativeCash).toBe(-825000 + 110800);
  });
});

describe("sensitivity — one variable at a time, Year-1 profit (FIN-17..FIN-21)", () => {
  it("FIN-17 price +10% → +307,296; FIN-18 price −10% → −307,296", () => {
    expect(sensitivity(base, "price", 0.1).deltaProfit).toBeCloseTo(307296, 0);
    expect(sensitivity(base, "price", -0.1).deltaProfit).toBeCloseTo(-307296, 0);
  });
  it("FIN-19 volume +10% → +248,160", () => {
    expect(sensitivity(base, "volume", 0.1).deltaProfit).toBeCloseTo(248160, 0);
  });
  it("FIN-20 fixed +10% → −115,200", () => {
    expect(sensitivity(base, "fixed", 0.1).deltaProfit).toBe(-115200);
  });
  it("FIN-21 variable +10% → −68,640", () => {
    expect(sensitivity(base, "variable", 0.1).deltaProfit).toBe(-68640);
  });
  it("fee +10% moves only the fee component: −9,504", () => {
    expect(sensitivity(base, "fee", 0.1).deltaProfit).toBeCloseTo(-9504, 0);
  });
});

describe("ramp enrolment mode", () => {
  it("month m enrolments = rampStart × (1+g)^(m−1)", () => {
    const ramp = { ...base, enrolmentMode: "ramp" as const, rampStart: 100, monthlyGrowthPct: 0.1 };
    expect(enrolmentsInMonth(ramp, 1)).toBe(100);
    expect(enrolmentsInMonth(ramp, 2)).toBeCloseTo(110, 10);
    expect(enrolmentsInMonth(ramp, 3)).toBeCloseTo(121, 10);
  });
  it("ramp with zero growth matches the yearly mode at the same volume", () => {
    const ramp = { ...base, enrolmentMode: "ramp" as const, rampStart: 220, monthlyGrowthPct: 0 };
    expect(monthlyCashFlow(ramp)[0]?.profit).toBe(monthlyCashFlow(base)[0]?.profit);
  });
  it("yearly mode is piecewise-constant across the three years", () => {
    expect(enrolmentsInMonth(base, 1)).toBe(220);
    expect(enrolmentsInMonth(base, 13)).toBe(330);
    expect(enrolmentsInMonth(base, 25)).toBe(462);
  });
});

describe("validation", () => {
  it("accepts the approved Base inputs", () => {
    expect(validateFinancialInputs(base)).toEqual([]);
  });
  it("rejects negative price, costs, enrolments and investment", () => {
    const bad = {
      ...base,
      price: -5,
      instructorShare: -1,
      investment: -100,
      enrolmentsByYear: [220, -3, 462] as [number, number, number],
    };
    const errors = validateFinancialInputs(bad);
    expect(errors.map((e) => e.field)).toEqual(
      expect.arrayContaining(["price", "instructorShare", "investment", "enrolmentsByYear.1"]),
    );
  });
  it("rejects a payment fee outside 0..1", () => {
    expect(validateFinancialInputs({ ...base, paymentFeePct: 1.5 }).map((e) => e.field)).toContain("paymentFeePct");
    expect(validateFinancialInputs({ ...base, paymentFeePct: -0.1 }).map((e) => e.field)).toContain("paymentFeePct");
    expect(validateFinancialInputs({ ...base, paymentFeePct: 1 }).map((e) => e.field)).not.toContain("paymentFeePct");
  });
  it("rejects monthly growth below −100%", () => {
    expect(validateFinancialInputs({ ...base, monthlyGrowthPct: -1.5 }).map((e) => e.field)).toContain("monthlyGrowthPct");
  });
});

describe("display rounding helpers", () => {
  it("round2 rounds to 2 decimals; roundMoney to whole units", () => {
    expect(round2(102.1276)).toBe(102.13);
    expect(round2(696.3636)).toBe(696.36);
    expect(roundMoney(122553.19)).toBe(122553);
  });
});
