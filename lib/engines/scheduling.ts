/**
 * Project scheduling engine — general DAG CPM, PERT and economic time
 * crashing. Pure functions only; no React, no browser APIs.
 *
 * Conventions (Blueprint v1.1 §3.2, §10): zero-based time, ES = 0 for start
 * activities, project duration = max EF over terminal activities. The
 * backward pass uses LF = min successor LS (the v1.1 fix — never
 * successor LF). Test IDs: PM-01..PM-08, PM-12..PM-34, PM-AK-*.
 */
import type { Activity } from "../types";

/** Numerical tolerance for slack / duration comparisons. */
export const CPM_TOLERANCE = 1e-9;

/** One structural or data validation issue. */
export interface ActivityValidationIssue {
  activityId: string | null;
  code:
    | "duplicate-id"
    | "missing-predecessor"
    | "self-dependency"
    | "cycle"
    | "invalid-duration"
    | "invalid-pert-order"
    | "invalid-crash-duration"
    | "invalid-crash-cost";
  message: string;
}

/**
 * Validate an activity set: missing predecessors, self-dependencies,
 * cycles (named in the message), durations ≤ 0, PERT ordering
 * To ≤ Tm ≤ Tp, crash duration above normal duration, crash cost below
 * normal cost. Returns an empty array when the set is valid.
 * Test IDs: PM-05, PM-06 (cycles, missing predecessors, invalid PERT).
 */
export function validateActivities(activities: readonly Activity[]): ActivityValidationIssue[] {
  const issues: ActivityValidationIssue[] = [];
  const ids = new Set<string>();
  for (const a of activities) {
    if (ids.has(a.id)) {
      issues.push({
        activityId: a.id,
        code: "duplicate-id",
        message: `Duplicate activity id "${a.id}". Activity ids must be unique.`,
      });
    }
    ids.add(a.id);
  }
  for (const a of activities) {
    if (!(a.duration > 0) || !Number.isFinite(a.duration)) {
      issues.push({
        activityId: a.id,
        code: "invalid-duration",
        message: `Activity "${a.id}" has duration ${a.duration}. Durations must be positive finite numbers.`,
      });
    }
    for (const p of a.predecessors) {
      if (p === a.id) {
        issues.push({
          activityId: a.id,
          code: "self-dependency",
          message: `Activity "${a.id}" lists itself as a predecessor. An activity cannot depend on itself.`,
        });
      } else if (!ids.has(p)) {
        issues.push({
          activityId: a.id,
          code: "missing-predecessor",
          message: `Activity "${a.id}" lists predecessor "${p}", which does not exist in the activity set.`,
        });
      }
    }
    if (a.optimistic > a.mostLikely || a.mostLikely > a.pessimistic) {
      issues.push({
        activityId: a.id,
        code: "invalid-pert-order",
        message: `Activity "${a.id}" has invalid PERT ordering To=${a.optimistic}, Tm=${a.mostLikely}, Tp=${a.pessimistic}. The ordering To ≤ Tm ≤ Tp is required.`,
      });
    }
    if (a.crashDuration !== null && a.crashDuration > a.normalDuration) {
      issues.push({
        activityId: a.id,
        code: "invalid-crash-duration",
        message: `Activity "${a.id}" has crash duration ${a.crashDuration} above its normal duration ${a.normalDuration}. Crash duration can never exceed normal duration.`,
      });
    }
    if (
      a.normalCost !== null &&
      a.crashCost !== null &&
      a.crashCost < a.normalCost
    ) {
      issues.push({
        activityId: a.id,
        code: "invalid-crash-cost",
        message: `Activity "${a.id}" has crash cost ${a.crashCost} below its normal cost ${a.normalCost}. Crashing cannot cost less than the normal cost.`,
      });
    }
  }

  // Cycle detection (iterative DFS) — reports the cycle path when found.
  const byId = new Map(activities.map((a) => [a.id, a]));
  const state = new Map<string, "visiting" | "done">();
  const findCycle = (startId: string): string[] | null => {
    const stack: string[] = [];
    const visit = (id: string): string[] | null => {
      state.set(id, "visiting");
      stack.push(id);
      const activity = byId.get(id);
      for (const p of activity?.predecessors ?? []) {
        if (!byId.has(p) || p === id) continue; // handled by other checks
        if (state.get(p) === "visiting") {
          const at = stack.indexOf(p);
          return [...stack.slice(at), p];
        }
        if (!state.has(p)) {
          const found = visit(p);
          if (found) return found;
        }
      }
      stack.pop();
      state.set(id, "done");
      return null;
    };
    return visit(startId);
  };
  for (const a of activities) {
    if (!state.has(a.id)) {
      const cycle = findCycle(a.id);
      if (cycle) {
        issues.push({
          activityId: cycle[0] ?? null,
          code: "cycle",
          message: `Circular dependency detected: ${cycle.join(" → ")}. A schedule must be a directed acyclic graph (DAG).`,
        });
        break; // one cycle report is enough to block the schedule
      }
    }
  }
  return issues;
}

/** Throw unless the activity set is valid; used by the engines below. */
function assertValid(activities: readonly Activity[]): void {
  const issues = validateActivities(activities);
  if (issues.length > 0) {
    throw new Error(
      `Invalid activity set: ${issues.map((i) => i.message).join(" ")}`,
    );
  }
}

/** Per-activity CPM result. */
export interface CPMActivityResult {
  id: string;
  /** Earliest start. */
  es: number;
  /** Earliest finish = ES + duration. */
  ef: number;
  /** Latest start = LF − duration. */
  ls: number;
  /** Latest finish. */
  lf: number;
  /** Slack = LS − ES. */
  slack: number;
  /** True when slack is zero within tolerance. */
  critical: boolean;
}

export interface CPMResult {
  /** Per-activity results in input order. */
  results: CPMActivityResult[];
  /** Per-activity results keyed by id. */
  byId: Record<string, CPMActivityResult>;
  /** Project duration = max EF over terminal activities. */
  projectDuration: number;
  /** ALL critical paths (arrays of activity ids), start → finish. */
  criticalPaths: string[][];
  /** Topological order of activity ids. */
  topologicalOrder: string[];
}

function successorsOf(activities: readonly Activity[]): Map<string, string[]> {
  const successors = new Map<string, string[]>();
  for (const a of activities) successors.set(a.id, []);
  for (const a of activities) {
    for (const p of a.predecessors) {
      successors.get(p)?.push(a.id);
    }
  }
  return successors;
}

/** Kahn topological sort; throws on a cycle (callers validate first). */
function topologicalSort(activities: readonly Activity[]): string[] {
  const inDegree = new Map(activities.map((a) => [a.id, a.predecessors.length]));
  const successors = successorsOf(activities);
  const queue: string[] = activities
    .filter((a) => a.predecessors.length === 0)
    .map((a) => a.id);
  const order: string[] = [];
  while (queue.length > 0) {
    const id = queue.shift();
    if (id === undefined) break;
    order.push(id);
    for (const s of successors.get(id) ?? []) {
      const remaining = (inDegree.get(s) ?? 0) - 1;
      inDegree.set(s, remaining);
      if (remaining === 0) queue.push(s);
    }
  }
  if (order.length !== activities.length) {
    throw new Error("Cycle detected in activity graph — a schedule must be a DAG.");
  }
  return order;
}

/**
 * CPM forward + backward pass over a general DAG. Supports multiple start
 * and end activities and multiple critical paths. Forward: ES = max EF of
 * predecessors (0 for starts), EF = ES + duration. Backward: LF = project
 * duration for terminals, otherwise min LS of successors; LS = LF −
 * duration. Slack = LS − ES; critical when slack is 0.
 * Test IDs: PM-01..PM-04, PM-12, PM-16, PM-20, PM-AK-*.
 */
export function computeCPM(activities: readonly Activity[]): CPMResult {
  assertValid(activities);
  const byId = new Map(activities.map((a) => [a.id, a]));
  const successors = successorsOf(activities);
  const order = topologicalSort(activities);

  const es = new Map<string, number>();
  const ef = new Map<string, number>();
  for (const id of order) {
    const a = byId.get(id);
    if (!a) continue;
    const start = a.predecessors.reduce(
      (max, p) => Math.max(max, ef.get(p) ?? 0),
      0,
    );
    es.set(id, start);
    ef.set(id, start + a.duration);
  }
  const projectDuration = Math.max(0, ...[...ef.values()]);

  const lf = new Map<string, number>();
  const ls = new Map<string, number>();
  for (let i = order.length - 1; i >= 0; i--) {
    const id = order[i];
    if (id === undefined) continue;
    const a = byId.get(id);
    if (!a) continue;
    const succs = successors.get(id) ?? [];
    const finish =
      succs.length === 0
        ? projectDuration
        : Math.min(...succs.map((s) => ls.get(s) ?? projectDuration));
    lf.set(id, finish);
    ls.set(id, finish - a.duration);
  }

  const results: CPMActivityResult[] = activities.map((a) => {
    const activityEs = es.get(a.id) ?? 0;
    const activityLs = ls.get(a.id) ?? 0;
    const slack = activityLs - activityEs;
    return {
      id: a.id,
      es: activityEs,
      ef: ef.get(a.id) ?? 0,
      ls: activityLs,
      lf: lf.get(a.id) ?? 0,
      slack,
      critical: Math.abs(slack) <= CPM_TOLERANCE,
    };
  });
  const byIdResult: Record<string, CPMActivityResult> = {};
  for (const r of results) byIdResult[r.id] = r;

  // Critical paths: DFS over critical activities, following only "tight"
  // edges (successor ES == predecessor EF), from start activities (ES = 0)
  // to terminal activities. Every such maximal chain sums to the project
  // duration, so all critical paths are enumerated.
  const criticalPaths: string[][] = [];
  const isCritical = (id: string): boolean => byIdResult[id]?.critical ?? false;
  const dfs = (id: string, path: string[]): void => {
    const current = byIdResult[id];
    if (!current) return;
    const next = [...path, id];
    const succs = (successors.get(id) ?? []).filter(
      (s) =>
        isCritical(s) &&
        Math.abs((byIdResult[s]?.es ?? 0) - current.ef) <= CPM_TOLERANCE,
    );
    if (succs.length === 0) {
      // End of a tight chain — a complete critical path only when the
      // activity is terminal in the full graph.
      if ((successors.get(id) ?? []).length === 0) criticalPaths.push(next);
      return;
    }
    for (const s of succs) dfs(s, next);
  };
  for (const a of activities) {
    const r = byIdResult[a.id];
    if (r && r.critical && a.predecessors.length === 0) dfs(a.id, []);
  }
  // A critical path must end at a terminal activity; drop any chain that
  // stopped at a non-terminal (cannot happen for tight chains, but guard).
  const completePaths = criticalPaths.filter((p) => {
    const last = p[p.length - 1];
    return last !== undefined && (successors.get(last) ?? []).length === 0;
  });

  return {
    results,
    byId: byIdResult,
    projectDuration,
    criticalPaths: completePaths,
    topologicalOrder: order,
  };
}

/** Per-activity PERT values. */
export interface PERTActivityResult {
  id: string;
  /** Expected time Te = (To + 4Tm + Tp) / 6. */
  te: number;
  /** Standard deviation σ = (Tp − To) / 6. */
  sigma: number;
  /** Variance σ² = ((Tp − To) / 6)². */
  variance: number;
}

export interface PERTResult {
  perActivity: PERTActivityResult[];
  /** The selected critical path (first critical path from the CPM). */
  criticalPath: string[];
  /** Expected project duration = Σ Te over the critical path. */
  criticalPathTe: number;
  /** Path variance = Σ σ² over the critical path. */
  pathVariance: number;
  /** Project σ = √(path variance). */
  projectSigma: number;
  /**
   * Warning when more than one critical path exists: the normal
   * approximation uses one path only and understates the true risk.
   */
  multiPathWarning: string | null;
  /** Z = (target − expected) / σ. */
  zScore: (target: number) => number;
  /** P(finish by target) via the normal CDF. */
  completionProbability: (target: number) => number;
}

/** Abramowitz & Stegun 7.1.26 — |error| < 1.5e−7. No dependency needed. */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t *
      Math.exp(-ax * ax);
  return sign * y;
}

/** Standard normal CDF: Φ(z) = 0.5 × (1 + erf(z / √2)). */
export function normalCDF(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

/**
 * PERT analysis over a CPM result. Te = (To + 4Tm + Tp)/6,
 * σ = (Tp − To)/6, σ² = ((Tp − To)/6)². Path variance is the sum of the
 * activity variances on the selected critical path; project σ is its
 * square root. Z = (target − expected) / σ; probability from the normal CDF.
 * Test IDs: PM-13, PM-14, PM-15, PM-22..PM-25.
 */
export function computePERT(
  activities: readonly Activity[],
  cpm: CPMResult,
): PERTResult {
  const perActivity: PERTActivityResult[] = activities.map((a) => {
    const te = (a.optimistic + 4 * a.mostLikely + a.pessimistic) / 6;
    const sigma = (a.pessimistic - a.optimistic) / 6;
    return { id: a.id, te, sigma, variance: sigma * sigma };
  });
  const byId = new Map(perActivity.map((p) => [p.id, p]));
  const criticalPath = cpm.criticalPaths[0] ?? [];
  const criticalPathTe = criticalPath.reduce((s, id) => s + (byId.get(id)?.te ?? 0), 0);
  const pathVariance = criticalPath.reduce(
    (s, id) => s + (byId.get(id)?.variance ?? 0),
    0,
  );
  const projectSigma = Math.sqrt(pathVariance);
  const multiPathWarning =
    cpm.criticalPaths.length > 1
      ? `Multiple critical paths exist (${cpm.criticalPaths.length} found). The normal approximation uses the selected path (${criticalPath.join("–")}) only; near-critical paths can also delay the project, so the stated probability is an upper bound, not a guarantee.`
      : null;
  const zScore = (target: number): number => {
    if (projectSigma === 0) return target >= criticalPathTe ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
    return (target - criticalPathTe) / projectSigma;
  };
  const completionProbability = (target: number): number => {
    if (projectSigma === 0) return target >= criticalPathTe ? 1 : 0;
    return normalCDF(zScore(target));
  };
  return {
    perActivity,
    criticalPath,
    criticalPathTe,
    pathVariance,
    projectSigma,
    multiPathWarning,
    zScore,
    completionProbability,
  };
}

/**
 * Crash cost slope for one activity: slope = (crashCost − normalCost) /
 * (normalDuration − crashDuration). Returns null when the activity is not
 * crashable (no crash data, or crash duration equals normal duration).
 */
export function crashSlope(activity: Activity): number | null {
  if (
    activity.crashDuration === null ||
    activity.normalCost === null ||
    activity.crashCost === null
  ) {
    return null;
  }
  const daysSaved = activity.normalDuration - activity.crashDuration;
  if (daysSaved <= 0) return null;
  return (activity.crashCost - activity.normalCost) / daysSaved;
}

export interface CrashStepResult {
  possible: boolean;
  reason?: string;
  /** Activities crashed by one day in this step (a set, not one activity). */
  crashedActivityIds?: string[];
  /** Incremental cost of this step (sum of the crashed activities' slopes). */
  stepCost?: number;
  previousDuration?: number;
  newDuration?: number;
  newCriticalPaths?: string[][];
  /** Full duration map after the step (id → duration in days). */
  newDurations?: Record<string, number>;
  /** True when the set was chosen by the greedy fallback (large networks). */
  heuristicUsed?: boolean;
}

/** Exact minimum-cost hitting set over the critical paths (branch & bound). */
function cheapestHittingSet(
  paths: readonly (readonly string[])[],
  crashable: ReadonlyMap<string, number>,
  orderIndex: ReadonlyMap<string, number>,
): { set: string[]; cost: number; heuristic: boolean } | null {
  const candidateIds = [...crashable.keys()];
  if (candidateIds.length === 0) return null;
  // Exact search is affordable for small candidate sets; beyond that use a
  // documented greedy fallback (cost per newly covered path).
  if (candidateIds.length > 24) {
    const uncovered = new Set(paths.map((_, i) => i));
    const chosen: string[] = [];
    let cost = 0;
    while (uncovered.size > 0) {
      let best: string | null = null;
      let bestRatio = Number.POSITIVE_INFINITY;
      for (const id of candidateIds) {
        if (chosen.includes(id)) continue;
        const covers = [...uncovered].filter((pi) => paths[pi]?.includes(id)).length;
        if (covers === 0) continue;
        const ratio = (crashable.get(id) ?? 0) / covers;
        if (
          ratio < bestRatio ||
          (ratio === bestRatio &&
            (orderIndex.get(id) ?? 0) < (orderIndex.get(best ?? "") ?? 0))
        ) {
          best = id;
          bestRatio = ratio;
        }
      }
      if (best === null) return null;
      chosen.push(best);
      cost += crashable.get(best) ?? 0;
      for (const pi of [...uncovered]) {
        if (paths[pi]?.includes(best)) uncovered.delete(pi);
      }
    }
    return { set: chosen, cost, heuristic: true };
  }

  // Mutable holder: TS cannot track assignments to `best` made inside the
  // recursive closure, so a plain `let` narrows to null after the call.
  const bestHolder: { value: { set: string[]; cost: number } | null } = { value: null };
  const search = (uncovered: Set<number>, chosen: string[], cost: number): void => {
    if (bestHolder.value && cost >= bestHolder.value.cost) return; // prune: cannot beat the incumbent
    if (uncovered.size === 0) {
      if (!bestHolder.value || cost < bestHolder.value.cost) {
        bestHolder.value = { set: [...chosen], cost };
      }
      return;
    }
    const firstPath = [...uncovered][0];
    const path = paths[firstPath ?? 0] ?? [];
    // Branch on every crashable activity of the first uncovered path.
    for (const id of path) {
      if (!crashable.has(id) || chosen.includes(id)) continue;
      const next = new Set(uncovered);
      paths.forEach((p, pi) => {
        if (p.includes(id)) next.delete(pi);
      });
      chosen.push(id);
      search(next, chosen, cost + (crashable.get(id) ?? 0));
      chosen.pop();
    }
  };
  search(new Set(paths.map((_, i) => i)), [], 0);
  const best = bestHolder.value;
  return best ? { set: best.set, cost: best.cost, heuristic: false } : null;
}

/**
 * One one-day crashing step. Recomputes CPM, then finds the lowest-cost
 * SET of activities (one per current critical path; an activity shared by
 * several paths counts once) that reduces every critical path by one day.
 * Each crashed activity must still be above its crash-duration floor.
 * Returns { possible: false } when no single-day reduction exists.
 * Test IDs: PM-07 (Lecture 4 joint crash), PM-26..PM-32.
 */
export function crashOneDay(
  activities: readonly Activity[],
  currentDurations: Readonly<Record<string, number>>,
): CrashStepResult {
  const effective: Activity[] = activities.map((a) => ({
    ...a,
    duration: currentDurations[a.id] ?? a.duration,
  }));
  const cpm = computeCPM(effective);
  const previousDuration = cpm.projectDuration;
  if (cpm.criticalPaths.length === 0) {
    return { possible: false, reason: "No critical path found — nothing to crash." };
  }

  // Crashable activities on any critical path, with their slopes.
  const crashable = new Map<string, number>();
  const orderIndex = new Map(activities.map((a, i) => [a.id, i]));
  for (const path of cpm.criticalPaths) {
    for (const id of path) {
      if (crashable.has(id)) continue;
      const a = effective.find((x) => x.id === id);
      if (!a) continue;
      const current = currentDurations[id] ?? a.duration;
      if (a.crashDuration === null || current <= a.crashDuration) continue;
      const slope = crashSlope(a);
      if (slope === null) continue;
      crashable.set(id, slope);
    }
  }

  const chosen = cheapestHittingSet(cpm.criticalPaths, crashable, orderIndex);
  if (!chosen) {
    return {
      possible: false,
      reason:
        "No feasible one-day reduction: at least one critical path has no crashable activity left above its crash-duration floor.",
    };
  }

  const newDurations: Record<string, number> = { ...currentDurations };
  for (const a of activities) {
    if (newDurations[a.id] === undefined) newDurations[a.id] = a.duration;
  }
  for (const id of chosen.set) {
    newDurations[id] = (newDurations[id] ?? 0) - 1;
  }
  const after: Activity[] = activities.map((a) => ({
    ...a,
    duration: newDurations[a.id] ?? a.duration,
  }));
  const afterCpm = computeCPM(after);
  if (afterCpm.projectDuration >= previousDuration - CPM_TOLERANCE) {
    return {
      possible: false,
      reason:
        "Crashing the cheapest critical set does not reduce the project duration — a near-critical path is now binding.",
    };
  }
  return {
    possible: true,
    crashedActivityIds: chosen.set,
    stepCost: chosen.cost,
    previousDuration,
    newDuration: afterCpm.projectDuration,
    newCriticalPaths: afterCpm.criticalPaths,
    newDurations,
    heuristicUsed: chosen.heuristic,
  };
}

/** One step of a full crashing simulation. */
export interface CrashingStep {
  step: number;
  crashedActivityIds: string[];
  stepCost: number;
  cumulativeCost: number;
  durationBefore: number;
  durationAfter: number;
  /** Days actually saved by this step (normally 1). */
  daysSaved: number;
  /** Benefit of the days saved, or null when no benefit/day is supplied. */
  benefit: number | null;
  /** Marginal net benefit of this step (benefit − step cost), or null. */
  netBenefitStep: number | null;
  /** Cumulative net benefit after this step, or null. */
  cumulativeNetBenefit: number | null;
  criticalPathsAfter: string[][];
  heuristicUsed: boolean;
}

export interface CrashingSimulation {
  baselineDuration: number;
  steps: CrashingStep[];
  /** Technically minimum duration (no further one-day reduction possible). */
  minimumDuration: number;
  totalCostAtMinimum: number;
  cumulativeNetBenefitAtMinimum: number | null;
  /**
   * Economic optimum: the step index (0 = baseline, no crashing) at which
   * cumulative net benefit is maximal; ties take the last such step.
   * Null when no benefit per day is supplied.
   */
  economicOptimum:
    | {
        stepIndex: number;
        duration: number;
        cumulativeCost: number;
        cumulativeNetBenefit: number;
      }
    | null;
  /** Human-readable stop recommendation. */
  stopRecommendation: string;
}

/**
 * Full crashing simulation: repeatedly apply `crashOneDay` from the
 * baseline until no further one-day reduction is possible. Each step
 * recomputes CPM. With a benefit per day supplied, every step carries its
 * marginal and cumulative net benefit and the economic optimum is the step
 * with maximal cumulative net benefit. Without a benefit, the economic
 * optimum is unconfirmed (never invented).
 * Test IDs: PM-07, PM-26..PM-32 (A–K: 17 steps, minimum 55 d at
 * +EGP 181,000; optimum 62 d, net +11,000 at EGP 10,000/day).
 */
export function simulateCrashing(
  activities: readonly Activity[],
  benefitPerDay: number | null,
): CrashingSimulation {
  const baseline = computeCPM(activities);
  const steps: CrashingStep[] = [];
  let durations: Record<string, number> = {};
  for (const a of activities) durations[a.id] = a.duration;
  let cumulativeCost = 0;
  let cumulativeNet = 0;

  for (;;) {
    const step = crashOneDay(activities, durations);
    if (!step.possible || !step.crashedActivityIds || step.stepCost === undefined) {
      break;
    }
    const daysSaved = (step.previousDuration ?? 0) - (step.newDuration ?? 0);
    cumulativeCost += step.stepCost;
    const benefit =
      benefitPerDay === null ? null : benefitPerDay * daysSaved;
    const netStep = benefit === null ? null : benefit - step.stepCost;
    if (netStep !== null) cumulativeNet += netStep;
    steps.push({
      step: steps.length + 1,
      crashedActivityIds: step.crashedActivityIds,
      stepCost: step.stepCost,
      cumulativeCost,
      durationBefore: step.previousDuration ?? 0,
      durationAfter: step.newDuration ?? 0,
      daysSaved,
      benefit,
      netBenefitStep: netStep,
      cumulativeNetBenefit: benefit === null ? null : cumulativeNet,
      criticalPathsAfter: step.newCriticalPaths ?? [],
      heuristicUsed: step.heuristicUsed ?? false,
    });
    durations = step.newDurations ?? durations;
    if (steps.length > 10000) {
      throw new Error("Crashing simulation exceeded 10,000 steps — aborting.");
    }
  }

  const minimumDuration =
    steps.length > 0 ? (steps[steps.length - 1]?.durationAfter ?? baseline.projectDuration) : baseline.projectDuration;

  let economicOptimum: CrashingSimulation["economicOptimum"] = null;
  let stopRecommendation: string;
  if (benefitPerDay === null) {
    stopRecommendation = `No financial benefit per day saved was supplied, so no economic optimum can be confirmed. The technical minimum is ${minimumDuration} days at +${cumulativeCost.toLocaleString("en-EG")} additional cost. Supply a verified benefit per day to find the economic optimum.`;
  } else {
    // Cumulative net benefit at step 0 (baseline) is 0; the optimum is the
    // last step attaining the maximum (a zero-marginal step still counts).
    let bestIndex = 0;
    let bestNet = 0;
    steps.forEach((s, i) => {
      const net = s.cumulativeNetBenefit ?? 0;
      if (net >= bestNet) {
        bestNet = net;
        bestIndex = i + 1;
      }
    });
    const optimumStep = bestIndex === 0 ? null : steps[bestIndex - 1];
    economicOptimum = {
      stepIndex: bestIndex,
      duration: optimumStep ? optimumStep.durationAfter : baseline.projectDuration,
      cumulativeCost: optimumStep ? optimumStep.cumulativeCost : 0,
      cumulativeNetBenefit: bestNet,
    };
    if (bestIndex === 0) {
      stopRecommendation = `Crashing never pays at ${benefitPerDay.toLocaleString("en-EG")} per day saved: every one-day step costs more than it saves. Do not crash; keep the baseline duration of ${baseline.projectDuration} days.`;
    } else if (bestIndex === steps.length) {
      stopRecommendation = `Crash all the way to the technical minimum of ${minimumDuration} days: every step up to the minimum still pays at ${benefitPerDay.toLocaleString("en-EG")} per day saved (net +${bestNet.toLocaleString("en-EG")}).`;
    } else {
      const next = steps[bestIndex];
      stopRecommendation = `Stop after step ${bestIndex} at ${economicOptimum.duration} days (net +${bestNet.toLocaleString("en-EG")}). The next step${next ? ` (crash ${next.crashedActivityIds.join(" + ")})` : ""} costs more than the ${benefitPerDay.toLocaleString("en-EG")} per day it saves. The ${minimumDuration}-day technical minimum costs +${cumulativeCost.toLocaleString("en-EG")} and is not the economic optimum.`;
    }
  }

  return {
    baselineDuration: baseline.projectDuration,
    steps,
    minimumDuration,
    totalCostAtMinimum: cumulativeCost,
    cumulativeNetBenefitAtMinimum:
      benefitPerDay === null ? null : cumulativeNet,
    economicOptimum,
    stopRecommendation,
  };
}
