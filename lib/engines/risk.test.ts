/**
 * Risk engine tests — Blueprint v1.1 §11 (score = P × I; Low < 8,
 * Medium 8–14, High ≥ 15).
 */
import { describe, expect, it } from "vitest";
import { BASELINE_RISKS } from "../data/baseline";
import { riskBand } from "../types";
import { matrixCounts, riskScore, riskSummary, validateRiskItem } from "./risk";

describe("risk scoring and banding", () => {
  it("score = probability × impact", () => {
    expect(riskScore(5, 4)).toBe(20);
    expect(riskScore(1, 1)).toBe(1);
    expect(riskScore(5, 5)).toBe(25);
  });
  it("bands: Low < 8, Medium 8–14, High ≥ 15 (scores 7, 13, 14 cannot occur)", () => {
    expect(riskBand(1)).toBe("Low");
    expect(riskBand(6)).toBe("Low");
    expect(riskBand(8)).toBe("Medium");
    expect(riskBand(12)).toBe("Medium");
    expect(riskBand(15)).toBe("High");
    expect(riskBand(25)).toBe("High");
  });
});

describe("risk summary over the baseline register", () => {
  const summary = riskSummary(BASELINE_RISKS);
  it("counts 8 risks: 2 High, 3 Medium, 3 Low", () => {
    expect(summary.total).toBe(8);
    expect(summary.byBand).toEqual({ Low: 3, Medium: 3, High: 2 });
  });
  it("average score is 10.125", () => {
    expect(summary.averageScore).toBeCloseTo(10.125, 6);
  });
  it("every baseline high risk has an owner and a mitigation", () => {
    expect(summary.highRisksComplete).toBe(true);
    expect(summary.highRisksMissingOwnerOrMitigation).toEqual([]);
  });
  it("a high risk missing an owner or mitigation blocks 'report ready'", () => {
    const incomplete = [
      ...BASELINE_RISKS,
      {
        id: "R-99",
        title: "Unowned high risk",
        category: "Financial" as const,
        probability: 5,
        impact: 5,
        owner: "",
        mitigation: "",
        trigger: "",
      },
    ];
    const s = riskSummary(incomplete);
    expect(s.highRisksComplete).toBe(false);
    expect(s.highRisksMissingOwnerOrMitigation.map((r) => r.id)).toEqual(["R-99"]);
  });
});

describe("5×5 risk matrix", () => {
  it("counts land in the right cells and sum to the register size", () => {
    const grid = matrixCounts(BASELINE_RISKS);
    expect(grid).toHaveLength(5);
    for (const row of grid) expect(row).toHaveLength(5);
    // R-01: P5 × I4 → grid[4][3]; R-02: P4 × I4 → grid[3][3].
    expect(grid[4]?.[3]).toBe(1);
    expect(grid[3]?.[3]).toBe(1);
    // R-03 and R-05: P4 × I3 → grid[3][2].
    expect(grid[3]?.[2]).toBe(2);
    const total = grid.flat().reduce((s, n) => s + n, 0);
    expect(total).toBe(8);
  });
  it("an empty register gives an all-zero grid", () => {
    expect(matrixCounts([]).flat().every((n) => n === 0)).toBe(true);
  });
});

describe("risk item validation", () => {
  it("accepts baseline items and rejects out-of-range probability/impact", () => {
    for (const r of BASELINE_RISKS) expect(validateRiskItem(r)).toEqual([]);
    const bad = { ...BASELINE_RISKS[0], probability: 6, impact: 0 };
    expect(validateRiskItem(bad as never)).toHaveLength(2);
  });
});
