/**
 * Location & transport cost engine — business site comparison, the Lecture 6
 * classroom site-selection exercise and the Lecture 6 taxi operating-cost
 * example. Pure functions only; no React, no browser APIs.
 *
 * Currencies and units are preserved from the source: business sites in
 * EGP, the Lecture 6 classroom examples in USD / m³ / km and LE / km
 * respectively. No currency conversion is ever applied.
 * Test IDs: LOC-01..LOC-12 (workbook Checks sheet).
 */
import type { ClassroomSite, LocationSite, TaxiInputs } from "../types";
import type { FieldError } from "./finance";

/** Business site totals (EGP) for one site over its working period. */
export interface BusinessSiteTotals {
  /** Transport / month = distance × trips/month × cost/km. */
  transportMonthly: number;
  /** Monthly total = rent + security + operating + transport. */
  monthlyTotal: number;
  /** Period total = setup + monthly total × period months. */
  periodTotal: number;
}

/**
 * Business site totals. Transport = distanceKm × tripsPerMonth × costPerKm.
 * Test IDs: LOC-01 (Site A 859,680), LOC-02 (Site B 736,320).
 */
export function businessSiteTotals(site: LocationSite): BusinessSiteTotals {
  const transportMonthly =
    site.distanceKm * site.tripsPerMonth * site.costPerKm;
  const monthlyTotal =
    site.rentMonthly +
    site.securityMonthly +
    site.operatingMonthly +
    transportMonthly;
  return {
    transportMonthly,
    monthlyTotal,
    periodTotal: site.setupCost + monthlyTotal * site.periodMonths,
  };
}

export interface SiteComparison<T> {
  a: T;
  b: T;
  /** a total − b total (positive means B is cheaper). */
  difference: number;
  cheaperId: string;
  cheaperName: string;
}

/**
 * Compare two business sites by period total. The cheaper site is the one
 * with the lower period total. Test IDs: LOC-01, LOC-02 (difference
 * 123,360 in favour of Site B).
 */
export function compareBusinessSites(
  a: LocationSite,
  b: LocationSite,
): SiteComparison<BusinessSiteTotals> {
  const totalsA = businessSiteTotals(a);
  const totalsB = businessSiteTotals(b);
  const cheaper = totalsA.periodTotal <= totalsB.periodTotal ? a : b;
  return {
    a: totalsA,
    b: totalsB,
    difference: totalsA.periodTotal - totalsB.periodTotal,
    cheaperId: cheaper.id,
    cheaperName: cheaper.name,
  };
}

export type CrossoverResult =
  | {
      exists: true;
      /** Trips per month at which the two sites cost the same. */
      tripsPerMonth: number;
      /** Common period total at the crossover volume. */
      periodTotalAtCrossover: number;
    }
  | { exists: false; reason: string };

/**
 * Business-site crossover in trips/month: solve
 * setupA + months×(fixedA + rateA×t) = setupB + months×(fixedB + rateB×t),
 * where rate = distance × costPerKm per trip. A crossover exists only when
 * the per-trip transport rates differ. Note: the blueprint's "no
 * break-even volume" remark concerns fixed costs alone (on fixed costs
 * Site B is cheaper at every volume); the trip-volume crossover below is
 * a different variable — at the baseline 40 trips/month Site B is
 * cheaper, and the sites cross at ≈101.19 trips/month.
 */
export function businessCrossover(
  a: LocationSite,
  b: LocationSite,
): CrossoverResult {
  const fixedA = a.rentMonthly + a.securityMonthly + a.operatingMonthly;
  const fixedB = b.rentMonthly + b.securityMonthly + b.operatingMonthly;
  const rateA = a.distanceKm * a.costPerKm;
  const rateB = b.distanceKm * b.costPerKm;
  const months = a.periodMonths;
  if (months !== b.periodMonths) {
    return {
      exists: false,
      reason: "The two sites use different working periods — a single crossover volume is not defined.",
    };
  }
  const rateDiff = rateA - rateB;
  if (rateDiff === 0) {
    return {
      exists: false,
      reason:
        "Both sites have the same transport cost per trip, so their cost gap never changes with trip volume — no crossover exists.",
    };
  }
  const trips =
    (b.setupCost + months * fixedB - (a.setupCost + months * fixedA)) /
    (months * rateDiff);
  if (trips < 0) {
    return {
      exists: false,
      reason: `The crossover would occur at ${trips.toFixed(2)} trips/month, which is not a feasible volume — the cheaper site stays cheaper for every positive trip volume.`,
    };
  }
  const periodTotalAtCrossover =
    a.setupCost + months * (fixedA + rateA * trips);
  return { exists: true, tripsPerMonth: trips, periodTotalAtCrossover };
}

/** Lecture 6 classroom site totals (USD). */
export interface ClassroomSiteTotals {
  /** Fixed = setup + rent×months + security×weeks. */
  fixed: number;
  /** Variable = rate × distance × quantity. */
  variable: number;
  total: number;
}

/**
 * Lecture 6 classroom site totals. Transport = ratePerM3PerKm × distanceKm
 * × quantityM3. Site A: fixed 19,000, variable 345,000, total 364,000.
 * Site B: fixed 53,160, variable 247,250, total 300,410.
 * Test IDs: LOC-03, LOC-04.
 */
export function classroomSiteTotals(site: ClassroomSite): ClassroomSiteTotals {
  const fixed =
    site.setupCost +
    site.rentMonthly * site.rentMonths +
    site.securityWeekly * site.securityWeeks;
  const variable = site.ratePerM3PerKm * site.distanceKm * site.quantityM3;
  return { fixed, variable, total: fixed + variable };
}

/**
 * Compare two Lecture 6 classroom sites. Difference = A total − B total.
 * Test ID: LOC-05 (saving 63,590 in favour of Site B).
 */
export function compareClassroomSites(
  a: ClassroomSite,
  b: ClassroomSite,
): SiteComparison<ClassroomSiteTotals> {
  const totalsA = classroomSiteTotals(a);
  const totalsB = classroomSiteTotals(b);
  const cheaper = totalsA.total <= totalsB.total ? a : b;
  return {
    a: totalsA,
    b: totalsB,
    difference: totalsA.total - totalsB.total,
    cheaperId: cheaper.id,
    cheaperName: cheaper.name,
  };
}

export type ClassroomCrossoverResult =
  | {
      exists: true;
      /** Material quantity V* (m³) at which the two sites cost the same. */
      quantityM3: number;
      /** Common total cost at the crossover quantity. */
      totalAtCrossover: number;
    }
  | { exists: false; reason: string };

/**
 * Lecture 6 crossover quantity: solve fixedA + rateA×V = fixedB + rateB×V
 * with rate = ratePerM3PerKm × distance. Exact coefficients give
 * V* = 17,473 m³; with the lecturer's rounded coefficients (6.9 vs 4.9)
 * V* = 17,080 m³ (pass `roundRateCoefficients: true`). Null when the
 * rates are equal. The board's written "V = 17.44 m³" does not reproduce
 * from its own equation (discrepancy D3) and is never used.
 * Test IDs: LOC-06 (exact 17,473), LOC-07 (rounded 17,080).
 */
export function classroomCrossover(
  a: ClassroomSite,
  b: ClassroomSite,
  options?: { roundRateCoefficients?: boolean },
): ClassroomCrossoverResult {
  const round = options?.roundRateCoefficients === true;
  const rate = (s: ClassroomSite): number => {
    const r = s.ratePerM3PerKm * s.distanceKm;
    return round ? Math.round(r * 10) / 10 : r;
  };
  const rateA = rate(a);
  const rateB = rate(b);
  if (rateA === rateB) {
    return {
      exists: false,
      reason:
        "Both sites have the same transport rate per m³, so their cost gap never changes with quantity — no crossover exists.",
    };
  }
  const fixedA = classroomSiteTotals(a).fixed;
  const fixedB = classroomSiteTotals(b).fixed;
  const quantity = (fixedB - fixedA) / (rateA - rateB);
  if (quantity < 0) {
    return {
      exists: false,
      reason: `The crossover would occur at ${quantity.toFixed(0)} m³, which is not a feasible quantity — the cheaper site stays cheaper for every positive quantity.`,
    };
  }
  return {
    exists: true,
    quantityM3: quantity,
    totalAtCrossover: fixedA + rateA * quantity,
  };
}

/** Lecture 6 taxi analysis (LE). */
export interface TaxiAnalysis {
  /** Sum of the per-km components: 0.447 LE/km. */
  componentRate: number;
  /** The board's stated rate: 0.44 LE/km (truncated). */
  boardRate: number;
  /** Fixed cost / year = garage×12 + insurance + fixed depreciation. */
  fixed: number;
  /** Variable cost at the board rate: 0.44 × annualKm = 22,000. */
  variable: number;
  /** Variable cost at the exact component-sum rate: 22,350. */
  variableAtComponentRate: number;
  /** Total cost at the board rate (corrected): 24,900. */
  total: number;
  /** Total cost at the exact component-sum rate: 25,250. */
  totalAtComponentRate: number;
  /** Extra variable cost for the extra distance at the board rate: 880. */
  extraVariable: number;
  /** Total with the extra distance at the board rate (corrected): 25,780. */
  totalWithExtra: number;
  /** Cost / km, normal conditions, at the board rate: 0.498. */
  costPerKmNormal: number;
  /** Cost / km with the extra distance, at the board rate: 0.4958. */
  costPerKmWithExtra: number;
  /** Cost / km, normal conditions, at the component-sum rate: 0.505. */
  costPerKmNormalAtComponentRate: number;
  /** Cost / km with the extra distance, at the component-sum rate: 0.5028. */
  costPerKmWithExtraAtComponentRate: number;
  /** Board-arithmetic discrepancies (D4), shown separately, never silently fixed. */
  boardDiscrepancy: string[];
}

/**
 * Lecture 6 taxi operating cost. Corrected totals use the board's stated
 * rate 0.44 LE/km; the component sum 0.447 is shown alongside, and the
 * board's three arithmetic slips are documented in `boardDiscrepancy`
 * (D4): 0.44×50,000 = 22,000 (board wrote 22,400); 0.44×2,000 = 880
 * (board wrote 898); 25,300+898 = 26,198 (board wrote 26,196).
 * Test IDs: LOC-08..LOC-12.
 */
export function taxiAnalysis(inputs: TaxiInputs): TaxiAnalysis {
  const componentRate =
    inputs.gasolinePerKm +
    inputs.oilPerKm +
    inputs.tiresPerKm +
    inputs.depreciationPerKm +
    inputs.repairsPerKm +
    inputs.driverPerKm;
  const boardRate = 0.44;
  const fixed =
    inputs.garageMonthly * 12 +
    inputs.insuranceYearly +
    inputs.depreciationYearly;
  const variable = boardRate * inputs.annualKm;
  const variableAtComponentRate = componentRate * inputs.annualKm;
  const total = fixed + variable;
  const totalAtComponentRate = fixed + variableAtComponentRate;
  const extraVariable = boardRate * inputs.extraKm;
  const totalWithExtra = total + extraVariable;
  const boardDiscrepancy: string[] = [
    "The per-km components sum to 0.447 LE/km, but the board states the rate as 0.44 LE/km (truncated). Corrected totals below use the board's stated 0.44.",
    "Board slip 1: the board wrote variable cost 22,400 LE; 0.44 × 50,000 = 22,000 LE.",
    "Board slip 2: the board wrote extra variable cost 898 LE; 0.44 × 2,000 = 880 LE.",
    "Board slip 3: the board wrote total with extra distance 26,196 LE; even its own figures give 25,300 + 898 = 26,198 LE.",
    "Note: depreciation appears both as a fixed 2,000 LE/year and as 0.15 LE/km usage — transcribed as written on the board.",
  ];
  return {
    componentRate,
    boardRate,
    fixed,
    variable,
    variableAtComponentRate,
    total,
    totalAtComponentRate,
    extraVariable,
    totalWithExtra,
    costPerKmNormal: inputs.annualKm === 0 ? 0 : total / inputs.annualKm,
    costPerKmWithExtra:
      inputs.annualKm + inputs.extraKm === 0
        ? 0
        : totalWithExtra / (inputs.annualKm + inputs.extraKm),
    costPerKmNormalAtComponentRate:
      inputs.annualKm === 0 ? 0 : totalAtComponentRate / inputs.annualKm,
    costPerKmWithExtraAtComponentRate:
      inputs.annualKm + inputs.extraKm === 0
        ? 0
        : (totalAtComponentRate + componentRate * inputs.extraKm) /
          (inputs.annualKm + inputs.extraKm),
    boardDiscrepancy,
  };
}

/**
 * Validate a business site. Rejects negative distances, quantities,
 * costs and trip counts; zero trips is valid (transport = 0).
 */
export function validateBusinessSite(site: LocationSite): FieldError[] {
  const errors: FieldError[] = [];
  const check = (field: string, value: number, label: string): void => {
    if (!Number.isFinite(value)) {
      errors.push({ field, message: `${label} must be a finite number.` });
    } else if (value < 0) {
      errors.push({ field, message: `${label} cannot be negative.` });
    }
  };
  check("setupCost", site.setupCost, "Setup cost");
  check("rentMonthly", site.rentMonthly, "Monthly rent");
  check("securityMonthly", site.securityMonthly, "Monthly security cost");
  check("operatingMonthly", site.operatingMonthly, "Monthly operating cost");
  check("distanceKm", site.distanceKm, "Distance");
  check("tripsPerMonth", site.tripsPerMonth, "Trips per month");
  check("costPerKm", site.costPerKm, "Cost per km");
  check("periodMonths", site.periodMonths, "Working period (months)");
  return errors;
}

/**
 * Validate a Lecture 6 classroom site. Rejects negative distances and
 * quantities; zero quantity is valid (variable cost = 0).
 */
export function validateClassroomSite(site: ClassroomSite): FieldError[] {
  const errors: FieldError[] = [];
  const check = (field: string, value: number, label: string): void => {
    if (!Number.isFinite(value)) {
      errors.push({ field, message: `${label} must be a finite number.` });
    } else if (value < 0) {
      errors.push({ field, message: `${label} cannot be negative.` });
    }
  };
  check("distanceKm", site.distanceKm, "Average distance");
  check("rentMonthly", site.rentMonthly, "Monthly rent");
  check("rentMonths", site.rentMonths, "Rent period (months)");
  check("setupCost", site.setupCost, "Setup cost");
  check("securityWeekly", site.securityWeekly, "Weekly security cost");
  check("securityWeeks", site.securityWeeks, "Working period (weeks)");
  check("quantityM3", site.quantityM3, "Material quantity");
  check("ratePerM3PerKm", site.ratePerM3PerKm, "Hauling rate");
  return errors;
}

/** Validate taxi inputs (all costs, distances and rates must be ≥ 0). */
export function validateTaxiInputs(inputs: TaxiInputs): FieldError[] {
  const errors: FieldError[] = [];
  const check = (field: string, value: number, label: string): void => {
    if (!Number.isFinite(value)) {
      errors.push({ field, message: `${label} must be a finite number.` });
    } else if (value < 0) {
      errors.push({ field, message: `${label} cannot be negative.` });
    }
  };
  check("annualKm", inputs.annualKm, "Annual distance");
  check("garageMonthly", inputs.garageMonthly, "Garage cost");
  check("insuranceYearly", inputs.insuranceYearly, "Insurance and taxes");
  check("depreciationYearly", inputs.depreciationYearly, "Fixed depreciation");
  check("gasolinePerKm", inputs.gasolinePerKm, "Gasoline cost per km");
  check("oilPerKm", inputs.oilPerKm, "Oil cost per km");
  check("tiresPerKm", inputs.tiresPerKm, "Tires cost per km");
  check("depreciationPerKm", inputs.depreciationPerKm, "Depreciation per km");
  check("repairsPerKm", inputs.repairsPerKm, "Repairs cost per km");
  check("driverPerKm", inputs.driverPerKm, "Driver cost per km");
  check("extraKm", inputs.extraKm, "Extra distance");
  return errors;
}
