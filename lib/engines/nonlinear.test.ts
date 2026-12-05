/**
 * Nonlinear cost-function tests — Blueprint v1.1 §10, NL-01..NL-09
 * (workbook Checks sheet) plus domain edge cases. Lecture 5 example:
 * C(x) = 10 + 9x − 4x² + x³, Cm = 12.
 */
import { describe, expect, it } from "vitest";
import { baselineStudy } from "../data/baseline";
import { LECTURE5_NONLINEAR } from "../data/classroom";
import {
  breakEvenVolumes,
  evaluate,
  findOptimum,
  lossAt,
  minAVC,
  secondDerivativeCost,
  secondDerivativeProfit,
  validateNonlinear,
} from "./nonlinear";

const coeffs = {
  c0: LECTURE5_NONLINEAR.c0,
  c1: LECTURE5_NONLINEAR.c1,
  c2: LECTURE5_NONLINEAR.c2,
  c3: LECTURE5_NONLINEAR.c3,
};
const PRICE = LECTURE5_NONLINEAR.price;

describe("Lecture 5 evaluation table (validation report §4)", () => {
  it.each([
    // x, C(x), MC, AVC, ATC, R(x), profit
    [0, 10, 9, 9, null, 0, -10],
    [1, 16, 4, 6, 16, 12, -4],
    [2, 20, 5, 5, 10, 24, 4],
    [3, 28, 12, 6, 9.33, 36, 8],
    [4, 46, 25, 9, 11.5, 48, 2],
    [5, 80, 44, 14, 16, 60, -20],
    [6, 136, 69, 21, 22.67, 72, -64],
  ])(
    "x=%i → C=%i, MC=%i, AVC=%i, ATC=%s, R=%i, profit=%i",
    (x, c, mc, avc, atc, r, profit) => {
      const e = evaluate(coeffs, PRICE, x);
      expect(e.totalCost).toBeCloseTo(c, 6);
      expect(e.marginalCost).toBeCloseTo(mc, 6);
      expect(e.averageVariableCost).toBeCloseTo(avc, 6);
      if (atc === null) {
        expect(e.averageTotalCost).toBeNull();
      } else {
        expect(e.averageTotalCost).toBeCloseTo(atc, 2);
      }
      expect(e.revenue).toBeCloseTo(r, 6);
      expect(e.profit).toBeCloseTo(profit, 6);
    },
  );
});

describe("optimum (NL-01, NL-02, NL-07)", () => {
  const result = findOptimum(coeffs, PRICE);
  it("x* = 3 with maximum profit 8", () => {
    expect(result.optimum).toEqual({ x: 3, profit: 8 });
    expect(result.optimumKind).toBe("interior");
    expect(result.unbounded).toBe(false);
  });
  it("the negative root −1/3 is rejected (x ≥ 0)", () => {
    expect(result.rejectedRoots).toHaveLength(1);
    expect(result.rejectedRoots[0]).toBeCloseTo(-1 / 3, 6);
    expect(result.stationaryPoints).toHaveLength(1);
    expect(result.stationaryPoints[0]?.classification).toBe("maximum");
  });
  it("MC(x*) = Cm = 12 and π″(3) = −10 < 0 proves a maximum", () => {
    expect(evaluate(coeffs, PRICE, 3).marginalCost).toBe(12);
    expect(secondDerivativeProfit(coeffs, 3)).toBe(-10);
    // The workbook Nonlinear B23 cell labels 2c2+6c3x* as "π″" — it is
    // actually C″(x*) = +10. Both are reported here, correctly signed.
    expect(secondDerivativeCost(coeffs, 3)).toBe(10);
  });
});

describe("minimum AVC and shutdown loss (NL-03..NL-06)", () => {
  it("NL-03/NL-04 min AVC is 5 at x = 2", () => {
    const m = minAVC(coeffs);
    expect(m.x).toBe(2);
    expect(m.minAVC).toBe(5);
  });
  it("NL-05 total cost at x = 2 is 20", () => {
    expect(evaluate(coeffs, PRICE, 2).totalCost).toBe(20);
  });
  it("NL-06 loss at price 5, x = 2 is −10 (exactly the fixed cost)", () => {
    expect(lossAt(coeffs, 5, 2)).toBe(-10);
    expect(lossAt(coeffs, LECTURE5_NONLINEAR.shutdownPrice, LECTURE5_NONLINEAR.shutdownVolume)).toBe(-10);
  });
});

describe("break-even volumes (NL-08, NL-09)", () => {
  it("profit = 0 at ≈1.48 and ≈4.14 paid units", () => {
    const roots = breakEvenVolumes(coeffs, PRICE);
    expect(roots).toHaveLength(2);
    expect(roots[0]).toBeCloseTo(1.48, 1);
    expect(roots[1]).toBeCloseTo(4.14, 1);
    for (const r of roots) {
      expect(Math.abs(evaluate(coeffs, PRICE, r).profit)).toBeLessThan(1e-6);
    }
  });
});

describe("unbounded and capacity-limited cases", () => {
  it("c3 < 0 → profit unbounded, no finite maximum is invented", () => {
    const result = findOptimum({ c0: 10, c1: 9, c2: -4, c3: -1 }, 12);
    expect(result.unbounded).toBe(true);
    expect(result.optimum).toBeNull();
    expect(result.optimumKind).toBe("none");
  });
  it("with a capacity limit the maximum is evaluated within [0, maxX]", () => {
    const result = findOptimum({ c0: 10, c1: 9, c2: -4, c3: -1 }, 12, 10);
    expect(result.unbounded).toBe(false);
    expect(result.optimum).not.toBeNull();
    expect(result.optimum?.x).toBeLessThanOrEqual(10);
  });
  it("a linear profit function with price above MC is unbounded without a limit", () => {
    const result = findOptimum({ c0: 100, c1: 5, c2: 0, c3: 0 }, 12);
    expect(result.unbounded).toBe(true);
    expect(result.optimum).toBeNull();
  });
  it("a linear profit function with price below MC is maximised at the boundary x = 0", () => {
    const result = findOptimum({ c0: 100, c1: 5, c2: 0, c3: 0 }, 3);
    expect(result.unbounded).toBe(false);
    expect(result.optimum).toEqual({ x: 0, profit: -100 });
    expect(result.optimumKind).toBe("boundary");
  });
  it("minAVC returns null when AVC is linear (c3 = 0)", () => {
    expect(minAVC({ c0: 10, c1: 9, c2: -4, c3: 0 }).x).toBeNull();
  });
});

describe("validation", () => {
  it("accepts the Lecture 5 baseline", () => {
    expect(validateNonlinear(baselineStudy().nonlinear)).toEqual([]);
  });
  it("rejects negative fixed cost, price and shutdown volume", () => {
    const errors = validateNonlinear({ ...LECTURE5_NONLINEAR, c0: -1, price: -2, shutdownVolume: -1 });
    expect(errors.map((e) => e.field)).toEqual(
      expect.arrayContaining(["c0", "price", "shutdownVolume"]),
    );
  });
});
