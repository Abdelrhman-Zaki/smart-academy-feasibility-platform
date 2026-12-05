/**
 * Nonlinear cost-function engine — Lecture 5 (Blueprint v1.1 §3.3, §5
 * Module 10). Polynomial C(x) = c0 + c1·x + c2·x² + c3·x³, x ≥ 0, market
 * price Cm. Structured coefficients only — user input is never evaluated
 * as code. Analytical derivatives throughout; numerical root-finding uses
 * bisection over a documented scan. Test IDs: NL-01..NL-09.
 */
import type { NonlinearInputs } from "../types";
import type { FieldError } from "./finance";

export interface PolynomialCoefficients {
  c0: number;
  c1: number;
  c2: number;
  c3: number;
}

/** Full evaluation of the cost / revenue / profit functions at one x. */
export interface NonlinearEvaluation {
  x: number;
  /** Total cost C(x) = c0 + c1x + c2x² + c3x³. */
  totalCost: number;
  /** Variable cost VC(x) = C(x) − c0. */
  variableCost: number;
  /** Marginal cost MC(x) = C′(x) = c1 + 2c2x + 3c3x². */
  marginalCost: number;
  /** Average variable cost AVC(x) = VC(x)/x (limit c1 at x = 0). */
  averageVariableCost: number;
  /** Average total cost ATC(x) = C(x)/x; null at x = 0. */
  averageTotalCost: number | null;
  /** Revenue R(x) = Cm × x. */
  revenue: number;
  /** Profit π(x) = R(x) − C(x). */
  profit: number;
}

/**
 * Evaluate C(x), VC, MC, AVC, ATC, revenue and profit at one feasible
 * volume x ≥ 0. Test IDs: NL-05 (C(2) = 20), NL-07 (MC(3) = 12).
 */
export function evaluate(
  coeffs: PolynomialCoefficients,
  price: number,
  x: number,
): NonlinearEvaluation {
  const totalCost =
    coeffs.c0 +
    coeffs.c1 * x +
    coeffs.c2 * x * x +
    coeffs.c3 * x * x * x;
  const variableCost = totalCost - coeffs.c0;
  const marginalCost =
    coeffs.c1 + 2 * coeffs.c2 * x + 3 * coeffs.c3 * x * x;
  return {
    x,
    totalCost,
    variableCost,
    marginalCost,
    averageVariableCost: x === 0 ? coeffs.c1 : variableCost / x,
    averageTotalCost: x === 0 ? null : totalCost / x,
    revenue: price * x,
    profit: price * x - totalCost,
  };
}

/** Second derivative of total cost: C″(x) = 2c2 + 6c3x. */
export function secondDerivativeCost(coeffs: PolynomialCoefficients, x: number): number {
  return 2 * coeffs.c2 + 6 * coeffs.c3 * x;
}

/**
 * Second derivative of profit: π″(x) = −C″(x) = −(2c2 + 6c3x).
 * π″ < 0 proves a local maximum, π″ > 0 a local minimum.
 * (Workbook Nonlinear B23 labels 2c2+6c3x* as "π″" — that cell actually
 * computes C″(x*) = +10; the correct π″(3) = −10. See the validation
 * report §4. This engine reports both, correctly signed.)
 */
export function secondDerivativeProfit(
  coeffs: PolynomialCoefficients,
  x: number,
): number {
  return -secondDerivativeCost(coeffs, x);
}

export interface StationaryPoint {
  x: number;
  profit: number;
  /** π″(x): negative → local maximum, positive → local minimum. */
  secondDerivativeProfit: number;
  classification: "maximum" | "minimum" | "inflection";
}

export interface OptimumResult {
  /** Feasible stationary points (x ≥ 0), with second-derivative tests. */
  stationaryPoints: StationaryPoint[];
  /** Rejected roots (x < 0, outside the feasible domain). */
  rejectedRoots: number[];
  /**
   * The global profit maximum within the feasible range, or null when no
   * finite maximum exists (profit unbounded above).
   */
  optimum: { x: number; profit: number } | null;
  /** "interior" (stationary point), "boundary" (x = 0 or capacity), "none". */
  optimumKind: "interior" | "boundary" | "none";
  /** True when profit grows without bound as x → ∞. */
  unbounded: boolean;
  /** Explicit feasible range used for the global comparison. */
  feasibleRange: { min: number; max: number | null };
  notes: string[];
}

/**
 * Solve MC(x) = Cm analytically (quadratic formula on
 * 3c3x² + 2c2x + (c1 − Cm) = 0), keep feasible roots x ≥ 0, classify each
 * with the second-derivative test, and compare stationary points AND the
 * domain boundaries before declaring a global maximum. With no capacity
 * limit and no finite maximum (e.g. c3 < 0, profit → +∞), the result says
 * so instead of inventing a maximum. Test IDs: NL-01 (x* = 3),
 * NL-02 (max profit 8).
 */
export function findOptimum(
  coeffs: PolynomialCoefficients,
  price: number,
  maxX: number | null = null,
): OptimumResult {
  const notes: string[] = [];
  const feasibleRange = { min: 0, max: maxX };
  const stationaryPoints: StationaryPoint[] = [];
  const rejectedRoots: number[] = [];

  // MC(x) = Cm  ⟺  3c3·x² + 2c2·x + (c1 − Cm) = 0.
  const a = 3 * coeffs.c3;
  const b = 2 * coeffs.c2;
  const c = coeffs.c1 - price;
  const roots: number[] = [];
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) >= 1e-12) roots.push(-c / b);
    // a = b = 0: MC is constant; no stationary point (handled below).
  } else {
    const discriminant = b * b - 4 * a * c;
    if (discriminant >= 0) {
      const sqrt = Math.sqrt(discriminant);
      roots.push((-b + sqrt) / (2 * a), (-b - sqrt) / (2 * a));
    }
  }
  for (const r of roots) {
    if (r >= -1e-9) {
      const x = Math.max(0, r);
      const pi2 = secondDerivativeProfit(coeffs, x);
      stationaryPoints.push({
        x,
        profit: evaluate(coeffs, price, x).profit,
        secondDerivativeProfit: pi2,
        classification:
          pi2 < -1e-9 ? "maximum" : pi2 > 1e-9 ? "minimum" : "inflection",
      });
    } else {
      rejectedRoots.push(r);
    }
  }
  stationaryPoints.sort((p, q) => p.x - q.x);

  // Asymptotic behaviour as x → ∞ decides whether a finite global max can exist.
  let unbounded = false;
  if (coeffs.c3 < 0) {
    unbounded = true;
    notes.push("Profit is unbounded above: the cubic coefficient c3 < 0, so π(x) → +∞ as x → ∞. No finite maximum profit exists without a capacity limit.");
  } else if (coeffs.c3 === 0 && coeffs.c2 < 0) {
    unbounded = true;
    notes.push("Profit is unbounded above: with c3 = 0 and c2 < 0, π(x) grows quadratically. No finite maximum profit exists without a capacity limit.");
  } else if (coeffs.c3 === 0 && coeffs.c2 === 0 && price - coeffs.c1 > 0) {
    unbounded = true;
    notes.push("Profit is unbounded above: marginal cost is constant below the market price, so every extra unit adds profit. No finite maximum profit exists without a capacity limit.");
  }

  // Candidates for the global maximum: feasible stationary maxima + boundaries.
  const candidates: { x: number; profit: number; kind: "interior" | "boundary" }[] = [];
  for (const p of stationaryPoints) {
    if (p.classification === "maximum") {
      candidates.push({ x: p.x, profit: p.profit, kind: "interior" });
    }
  }
  candidates.push({
    x: 0,
    profit: evaluate(coeffs, price, 0).profit,
    kind: "boundary",
  });
  if (maxX !== null) {
    candidates.push({
      x: maxX,
      profit: evaluate(coeffs, price, maxX).profit,
      kind: "boundary",
    });
  }
  const feasibleCandidates = candidates.filter(
    (cand) => maxX === null || cand.x <= maxX + 1e-9,
  );

  let optimum: OptimumResult["optimum"] = null;
  let optimumKind: OptimumResult["optimumKind"] = "none";
  if (unbounded && maxX === null) {
    optimum = null;
    optimumKind = "none";
  } else if (feasibleCandidates.length > 0) {
    const best = feasibleCandidates.reduce((bestSoFar, cand) =>
      cand.profit > bestSoFar.profit ? cand : bestSoFar,
    );
    optimum = { x: best.x, profit: best.profit };
    optimumKind = best.kind;
  }
  if (maxX !== null && unbounded) {
    notes.push(`A capacity limit of ${maxX} units was supplied, so the maximum is evaluated within [0, ${maxX}] even though profit is unbounded without it.`);
  }
  return {
    stationaryPoints,
    rejectedRoots,
    optimum,
    optimumKind,
    unbounded: unbounded && maxX === null,
    feasibleRange,
    notes,
  };
}

export interface MinAVCResult {
  /** Volume minimising AVC, or null when no interior minimum exists. */
  x: number | null;
  /** Minimum AVC (the minimum acceptable market price), or null. */
  minAVC: number | null;
  reason: string;
}

/**
 * Minimum average variable cost: AVC(x) = c1 + c2x + c3x², so
 * AVC′(x) = c2 + 2c3x = 0 ⟺ x = −c2 / (2c3). A minimum requires
 * AVC″ = 2c3 > 0. Test IDs: NL-03 (min AVC 5), NL-04 (at x = 2).
 */
export function minAVC(coeffs: PolynomialCoefficients): MinAVCResult {
  if (coeffs.c3 === 0) {
    return {
      x: null,
      minAVC: null,
      reason:
        "AVC is linear (c3 = 0), so it has no interior minimum — it is monotone in x.",
    };
  }
  const x = -coeffs.c2 / (2 * coeffs.c3);
  if (x < 0) {
    return {
      x: null,
      minAVC: null,
      reason: `The stationary point of AVC is at x = ${x.toFixed(2)}, outside the feasible domain x ≥ 0 — AVC is monotone on the feasible range.`,
    };
  }
  if (coeffs.c3 < 0) {
    return {
      x: null,
      minAVC: null,
      reason:
        "AVC″ = 2c3 < 0, so the stationary point of AVC is a maximum, not a minimum — AVC has no interior minimum.",
    };
  }
  return {
    x,
    minAVC: coeffs.c1 + coeffs.c2 * x + coeffs.c3 * x * x,
    reason: `AVC′(x) = c2 + 2c3x = 0 at x = ${x}; AVC″ = 2c3 > 0 confirms a minimum.`,
  };
}

/**
 * Break-even volumes (profit = 0) by scanning profit over [0, scanMax]
 * in fixed steps and bisecting each sign-change bracket to 1e−9.
 * The scan is documented: step 0.05 over [0, 100] by default.
 * Test IDs: NL-08 (≈1.48), NL-09 (≈4.14).
 */
export function breakEvenVolumes(
  coeffs: PolynomialCoefficients,
  price: number,
  scanMax = 100,
  scanStep = 0.05,
): number[] {
  const profitAt = (x: number): number => evaluate(coeffs, price, x).profit;
  const roots: number[] = [];
  let prevX = 0;
  let prevP = profitAt(0);
  if (prevP === 0) roots.push(0);
  for (let x = scanStep; x <= scanMax + 1e-9; x += scanStep) {
    const p = profitAt(x);
    if (p === 0) {
      roots.push(x);
    } else if (prevP * p < 0) {
      // Bisection on [prevX, x].
      let lo = prevX;
      let hi = x;
      let flo = prevP;
      for (let i = 0; i < 100; i++) {
        const mid = (lo + hi) / 2;
        const fm = profitAt(mid);
        if (Math.abs(fm) < 1e-9 || hi - lo < 1e-9) {
          lo = mid;
          break;
        }
        if (flo * fm < 0) {
          hi = mid;
        } else {
          lo = mid;
          flo = fm;
        }
      }
      roots.push((lo + hi) / 2);
    }
    prevX = x;
    prevP = p;
  }
  return roots;
}

/**
 * Signed profit at a shutdown test (price, volume): loss = π(x) =
 * x × (price − ATC(x)). Negative means a loss of that magnitude.
 * Test ID: NL-06 (price 5, x = 2 → −10, exactly the fixed cost).
 */
export function lossAt(
  coeffs: PolynomialCoefficients,
  price: number,
  x: number,
): number {
  return evaluate(coeffs, price, x).profit;
}

/**
 * Validate nonlinear inputs: coefficients and prices must be finite;
 * fixed cost c0 ≥ 0; market and shutdown prices ≥ 0; shutdown volume ≥ 0.
 */
export function validateNonlinear(inputs: NonlinearInputs): FieldError[] {
  const errors: FieldError[] = [];
  const check = (field: string, value: number, label: string): void => {
    if (!Number.isFinite(value)) {
      errors.push({ field, message: `${label} must be a finite number.` });
    }
  };
  check("c0", inputs.c0, "Fixed cost c0");
  check("c1", inputs.c1, "Linear coefficient c1");
  check("c2", inputs.c2, "Quadratic coefficient c2");
  check("c3", inputs.c3, "Cubic coefficient c3");
  check("price", inputs.price, "Market price");
  check("shutdownPrice", inputs.shutdownPrice, "Shutdown test price");
  check("shutdownVolume", inputs.shutdownVolume, "Shutdown test volume");
  if (Number.isFinite(inputs.c0) && inputs.c0 < 0) {
    errors.push({ field: "c0", message: "Fixed cost c0 cannot be negative." });
  }
  if (Number.isFinite(inputs.price) && inputs.price < 0) {
    errors.push({ field: "price", message: "Market price cannot be negative." });
  }
  if (Number.isFinite(inputs.shutdownPrice) && inputs.shutdownPrice < 0) {
    errors.push({ field: "shutdownPrice", message: "Shutdown test price cannot be negative." });
  }
  if (Number.isFinite(inputs.shutdownVolume) && inputs.shutdownVolume < 0) {
    errors.push({ field: "shutdownVolume", message: "Shutdown test volume cannot be negative." });
  }
  return errors;
}
