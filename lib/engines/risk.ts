/**
 * Risk engine — risk scoring, banding, summary and the 5×5 risk matrix.
 * Pure functions only; no React, no browser APIs. Scoring follows
 * Blueprint v1.1 §11: score = probability × impact (both 1..5); bands
 * reuse `riskBand` from the shared types (Low < 8, Medium 8–14, High ≥ 15).
 * Note the complete, non-overlapping classification: scores 7, 13 and 14
 * cannot occur as P×I products, so no score falls between bands.
 */
import type { RiskBand, RiskItem } from "../types";
import { riskBand } from "../types";

/**
 * Risk score: score = probability × impact (each 1..5, so 1..25).
 */
export function riskScore(probability: number, impact: number): number {
  return probability * impact;
}

/** Band counts plus the high risks that block a "report ready" declaration. */
export interface RiskSummary {
  total: number;
  byBand: Record<RiskBand, number>;
  averageScore: number;
  /** High risks (score ≥ 15) missing an owner or a mitigation. */
  highRisksMissingOwnerOrMitigation: RiskItem[];
  /** True when every high risk has both an owner and a mitigation. */
  highRisksComplete: boolean;
}

/**
 * Summarise a risk register. Every high-risk entry must have an owner and
 * a mitigation before the final report can be declared ready — the
 * `highRisksMissingOwnerOrMitigation` list is the blocker.
 */
export function riskSummary(risks: readonly RiskItem[]): RiskSummary {
  const byBand: Record<RiskBand, number> = { Low: 0, Medium: 0, High: 0 };
  let scoreSum = 0;
  for (const r of risks) {
    byBand[riskBand(riskScore(r.probability, r.impact))]++;
    scoreSum += riskScore(r.probability, r.impact);
  }
  const highRisksMissingOwnerOrMitigation = risks.filter(
    (r) =>
      riskBand(riskScore(r.probability, r.impact)) === "High" &&
      (r.owner.trim() === "" || r.mitigation.trim() === ""),
  );
  return {
    total: risks.length,
    byBand,
    averageScore: risks.length === 0 ? 0 : scoreSum / risks.length,
    highRisksMissingOwnerOrMitigation,
    highRisksComplete: highRisksMissingOwnerOrMitigation.length === 0,
  };
}

/**
 * 5×5 risk-matrix counts. grid[p−1][i−1] = number of risks with
 * probability p and impact i (rows = probability 1..5, columns = impact
 * 1..5). Out-of-range values are ignored by the caller-facing validation.
 */
export function matrixCounts(risks: readonly RiskItem[]): number[][] {
  const grid: number[][] = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]);
  for (const r of risks) {
    const p = Math.round(r.probability);
    const i = Math.round(r.impact);
    if (p >= 1 && p <= 5 && i >= 1 && i <= 5) {
      const row = grid[p - 1];
      if (row !== undefined && row[i - 1] !== undefined) {
        row[i - 1] = (row[i - 1] ?? 0) + 1;
      }
    }
  }
  return grid;
}

/** Validate one risk item's probability / impact range (1..5). */
export function validateRiskItem(risk: RiskItem): string[] {
  const errors: string[] = [];
  if (!Number.isInteger(risk.probability) || risk.probability < 1 || risk.probability > 5) {
    errors.push(`Risk "${risk.id}": probability must be an integer from 1 to 5.`);
  }
  if (!Number.isInteger(risk.impact) || risk.impact < 1 || risk.impact > 5) {
    errors.push(`Risk "${risk.id}": impact must be an integer from 1 to 5.`);
  }
  return errors;
}
