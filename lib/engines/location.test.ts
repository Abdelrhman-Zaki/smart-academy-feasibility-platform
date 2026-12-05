/**
 * Location engine tests — Blueprint v1.1 §10, LOC-01..LOC-12 (workbook
 * Checks sheet) plus edge cases.
 */
import { describe, expect, it } from "vitest";
import { BASELINE_LOCATION_SITES, BASELINE_TAXI, LECTURE6_SITES } from "../data/baseline";
import {
  businessCrossover,
  businessSiteTotals,
  classroomCrossover,
  classroomSiteTotals,
  compareBusinessSites,
  compareClassroomSites,
  taxiAnalysis,
  validateBusinessSite,
  validateClassroomSite,
  validateTaxiInputs,
} from "./location";

const [siteA, siteB] = BASELINE_LOCATION_SITES;
const [classA, classB] = LECTURE6_SITES;
if (!siteA || !siteB || !classA || !classB) {
  throw new Error("Baseline location sites missing");
}

describe("business site comparison (LOC-01, LOC-02)", () => {
  it("Site A transport 8,640/mo, monthly 56,640, 12-month total 859,680", () => {
    const t = businessSiteTotals(siteA);
    expect(t.transportMonthly).toBe(8640);
    expect(t.monthlyTotal).toBe(56640);
    expect(t.periodTotal).toBe(859680);
  });
  it("Site B transport 15,360/mo, monthly 51,360, 12-month total 736,320", () => {
    const t = businessSiteTotals(siteB);
    expect(t.transportMonthly).toBe(15360);
    expect(t.monthlyTotal).toBe(51360);
    expect(t.periodTotal).toBe(736320);
  });
  it("Site B is cheaper by 123,360 over 12 months", () => {
    const cmp = compareBusinessSites(siteA, siteB);
    expect(cmp.difference).toBe(123360);
    expect(cmp.cheaperId).toBe("site-b");
  });
  it("crossover in trips/month exists at ≈101.19 (Site B cheaper below it)", () => {
    const cross = businessCrossover(siteA, siteB);
    expect(cross.exists).toBe(true);
    if (cross.exists) {
      expect(cross.tripsPerMonth).toBeCloseTo(101.19, 2);
      expect(cross.periodTotalAtCrossover).toBeCloseTo(1018286, 0);
    }
  });
  it("no crossover when the per-trip transport rates are equal", () => {
    const twin = { ...siteA, id: "twin", name: "Twin", setupCost: 100000 };
    const cross = businessCrossover(siteA, twin);
    expect(cross.exists).toBe(false);
    if (!cross.exists) expect(cross.reason).toMatch(/same transport cost per trip/);
  });
  it("zero trips → zero transport cost", () => {
    expect(businessSiteTotals({ ...siteA, tripsPerMonth: 0 }).transportMonthly).toBe(0);
  });
});

describe("Lecture 6 classroom site selection (LOC-03..LOC-07)", () => {
  it("Site A: fixed 19,000, variable 345,000, total 364,000", () => {
    expect(classroomSiteTotals(classA)).toEqual({ fixed: 19000, variable: 345000, total: 364000 });
  });
  it("Site B: fixed 53,160, variable 247,250, total 300,410", () => {
    const t = classroomSiteTotals(classB);
    expect(t.fixed).toBe(53160);
    expect(t.variable).toBeCloseTo(247250, 6);
    expect(t.total).toBeCloseTo(300410, 6);
  });
  it("saving from the right decision is 63,590 (Site B)", () => {
    const cmp = compareClassroomSites(classA, classB);
    expect(cmp.difference).toBe(63590);
    expect(cmp.cheaperId).toBe("L6-B");
  });
  it("crossover with exact coefficients is 17,473 m³", () => {
    const cross = classroomCrossover(classA, classB);
    expect(cross.exists).toBe(true);
    if (cross.exists) expect(cross.quantityM3).toBeCloseTo(17473, 0);
  });
  it("crossover with the lecturer's rounded coefficients (6.9 vs 4.9) is 17,080 m³", () => {
    const cross = classroomCrossover(classA, classB, { roundRateCoefficients: true });
    expect(cross.exists).toBe(true);
    if (cross.exists) expect(cross.quantityM3).toBeCloseTo(17080, 0);
  });
  it("no crossover when the transport rates per m³ are equal", () => {
    const twin = { ...classA, id: "twin", name: "Twin", setupCost: 99999 };
    const cross = classroomCrossover(classA, twin);
    expect(cross.exists).toBe(false);
  });
  it("zero quantity → zero variable cost", () => {
    expect(classroomSiteTotals({ ...classA, quantityM3: 0 }).variable).toBe(0);
  });
});

describe("Lecture 6 taxi (LOC-08..LOC-12, discrepancy D4)", () => {
  const taxi = taxiAnalysis(BASELINE_TAXI);
  it("component rate sums to 0.447 while the board states 0.44", () => {
    expect(taxi.componentRate).toBeCloseTo(0.447, 10);
    expect(taxi.boardRate).toBe(0.44);
  });
  it("fixed cost is 2,900 LE", () => {
    expect(taxi.fixed).toBe(2900);
  });
  it("corrected totals at 0.44: variable 22,000, total 24,900", () => {
    expect(taxi.variable).toBe(22000);
    expect(taxi.total).toBe(24900);
  });
  it("extra 2,000 km: variable 880, total 25,780", () => {
    expect(taxi.extraVariable).toBe(880);
    expect(taxi.totalWithExtra).toBe(25780);
  });
  it("cost/km is 0.498 normal and 0.4958 with the extra distance", () => {
    expect(taxi.costPerKmNormal).toBeCloseTo(0.498, 4);
    expect(taxi.costPerKmWithExtra).toBeCloseTo(0.4958, 4);
  });
  it("component-rate totals are also available (22,350 / 25,250)", () => {
    expect(taxi.variableAtComponentRate).toBeCloseTo(22350, 2);
    expect(taxi.totalAtComponentRate).toBeCloseTo(25250, 2);
  });
  it("board discrepancies document the three slips, never silently fixing them", () => {
    expect(taxi.boardDiscrepancy.length).toBeGreaterThanOrEqual(4);
    expect(taxi.boardDiscrepancy.join(" ")).toMatch(/22,400/);
    expect(taxi.boardDiscrepancy.join(" ")).toMatch(/898/);
    expect(taxi.boardDiscrepancy.join(" ")).toMatch(/26,196/);
  });
});

describe("validation", () => {
  it("accepts the baseline sites and taxi inputs", () => {
    expect(validateBusinessSite(siteA)).toEqual([]);
    expect(validateClassroomSite(classA)).toEqual([]);
    expect(validateTaxiInputs(BASELINE_TAXI)).toEqual([]);
  });
  it("rejects negative distance and negative quantity", () => {
    expect(validateBusinessSite({ ...siteA, distanceKm: -1 }).map((e) => e.field)).toContain("distanceKm");
    expect(validateClassroomSite({ ...classA, quantityM3: -5 }).map((e) => e.field)).toContain("quantityM3");
    expect(validateTaxiInputs({ ...BASELINE_TAXI, annualKm: -1 }).map((e) => e.field)).toContain("annualKm");
  });
});
