/**
 * Scheduling engine tests — Blueprint v1.1 §10, PM-01..PM-08, PM-12..PM-34,
 * PM-AK-* (workbook Checks sheet) plus edge cases and the Lecture 1–4
 * classroom datasets.
 */
import { describe, expect, it } from "vitest";
import { BASELINE_ACTIVITIES } from "../data/baseline";
import {
  LECTURE1_ACTIVITIES,
  LECTURE1_EXPECTED,
  LECTURE2_ACTIVITIES,
  LECTURE2_EXPECTED,
  LECTURE3_EX1_ACTIVITIES,
  LECTURE3_EX1_EXPECTED,
  LECTURE3_EX2_ACTIVITIES,
  LECTURE3_EX2_EXPECTED,
  LECTURE4_ACTIVITIES,
  LECTURE4_BENEFIT_PER_DAY,
  LECTURE4_EXPECTED,
} from "../data/classroom";
import type { Activity } from "../types";
import {
  computeCPM,
  computePERT,
  crashOneDay,
  crashSlope,
  simulateCrashing,
  validateActivities,
} from "./scheduling";

function activity(
  id: string,
  duration: number,
  predecessors: string[],
  extra?: Partial<Activity>,
): Activity {
  return {
    id,
    name: id,
    description: "",
    duration,
    predecessors,
    optimistic: duration,
    mostLikely: duration,
    pessimistic: duration,
    normalDuration: duration,
    crashDuration: null,
    normalCost: null,
    crashCost: null,
    ...extra,
  };
}

describe("A–K platform build — CPM (PM-01..PM-04, PM-12, PM-AK-*)", () => {
  const cpm = computeCPM(BASELINE_ACTIVITIES);
  it("project duration is 72 days", () => {
    expect(cpm.projectDuration).toBe(72);
  });
  it("critical path is A–B–D–E–G–I–J–K (sole critical path)", () => {
    expect(cpm.criticalPaths).toEqual([["A", "B", "D", "E", "G", "I", "J", "K"]]);
  });
  it("per-activity ES/EF/LS/LF/slack match the workbook Checks rows PM-AK-*", () => {
    const expected: Record<string, [number, number, number, number, number]> = {
      A: [0, 5, 0, 5, 0],
      B: [5, 13, 5, 13, 0],
      C: [13, 19, 19, 25, 6],
      D: [13, 20, 13, 20, 0],
      E: [20, 30, 20, 30, 0],
      F: [20, 25, 25, 30, 5],
      G: [30, 48, 30, 48, 0],
      H: [25, 39, 34, 48, 9],
      I: [48, 60, 48, 60, 0],
      J: [60, 68, 60, 68, 0],
      K: [68, 72, 68, 72, 0],
    };
    for (const [id, [es, ef, ls, lf, slack]] of Object.entries(expected)) {
      const r = cpm.byId[id];
      expect(r, `activity ${id}`).toMatchObject({ es, ef, ls, lf, slack });
      expect(r?.critical).toBe(slack === 0);
    }
  });
  it("slacks are C 6, F 5, H 9", () => {
    expect(cpm.byId["C"]?.slack).toBe(6);
    expect(cpm.byId["F"]?.slack).toBe(5);
    expect(cpm.byId["H"]?.slack).toBe(9);
  });
});

describe("A–K PERT (PM-13..PM-15)", () => {
  const pert = computePERT(BASELINE_ACTIVITIES, computeCPM(BASELINE_ACTIVITIES));
  it("expected duration 73.50 days, σ 2.72", () => {
    expect(pert.criticalPathTe).toBeCloseTo(73.5, 2);
    expect(pert.projectSigma).toBeCloseTo(2.72, 2);
  });
  it("P(≤75 days) = 70.9%; P(≤70 days) = 9.9%", () => {
    expect(pert.completionProbability(75)).toBeCloseTo(0.709, 3);
    expect(pert.completionProbability(70)).toBeCloseTo(0.099, 3);
  });
  it("no multi-path warning for the single critical path", () => {
    expect(pert.multiPathWarning).toBeNull();
  });
});

describe("Lecture 1 — bank network (PM-20, PM-21, PM-33, PM-34)", () => {
  const cpm = computeCPM(LECTURE1_ACTIVITIES);
  it("duration 20 weeks, critical path a–d–g", () => {
    expect(cpm.projectDuration).toBe(LECTURE1_EXPECTED.durationWeeks);
    expect(cpm.criticalPaths).toEqual([LECTURE1_EXPECTED.criticalPath]);
  });
  it("slacks b 6, c 6, e 2, f 2 (D6: c→g and f→g edges applied)", () => {
    for (const [id, slack] of Object.entries(LECTURE1_EXPECTED.slacks)) {
      expect(cpm.byId[id]?.slack, `activity ${id}`).toBe(slack);
    }
  });
});

describe("Lecture 2 — CPM exercise (PM-16..PM-19)", () => {
  const cpm = computeCPM(LECTURE2_ACTIVITIES);
  it("duration 33 weeks, critical path A–C–D–I–J", () => {
    expect(cpm.projectDuration).toBe(LECTURE2_EXPECTED.durationWeeks);
    expect(cpm.criticalPaths).toEqual([LECTURE2_EXPECTED.criticalPath]);
  });
  it("slacks B 3, E 16, F 16, G 13, H 13, K 13", () => {
    for (const [id, slack] of Object.entries(LECTURE2_EXPECTED.slacks)) {
      expect(cpm.byId[id]?.slack, `activity ${id}`).toBe(slack);
    }
  });
});

describe("Lecture 3 — PERT (PM-22..PM-25)", () => {
  it("Ex 1: critical path a–b–c, te 24.50; path te's 22.17 and 17.33", () => {
    const pert = computePERT(LECTURE3_EX1_ACTIVITIES, computeCPM(LECTURE3_EX1_ACTIVITIES));
    expect(pert.criticalPath).toEqual(LECTURE3_EX1_EXPECTED.criticalPath);
    expect(pert.criticalPathTe).toBeCloseTo(24.5, 2);
    const te = new Map(pert.perActivity.map((p) => [p.id, p.te]));
    expect((te.get("a") ?? 0) + (te.get("f") ?? 0) + (te.get("g") ?? 0) + (te.get("c") ?? 0)).toBeCloseTo(22.17, 2);
    expect((te.get("d") ?? 0) + (te.get("e") ?? 0) + (te.get("c") ?? 0)).toBeCloseTo(17.33, 2);
    // D1: f Te is 6.83, not the board cell's 12.17.
    expect(te.get("f")).toBeCloseTo(6.83, 2);
  });
  it("Ex 1: P(≤26 weeks) = 88% on the critical path", () => {
    const pert = computePERT(LECTURE3_EX1_ACTIVITIES, computeCPM(LECTURE3_EX1_ACTIVITIES));
    expect(pert.completionProbability(26)).toBeCloseTo(0.88, 2);
  });
  it("Ex 2: critical path 1-2-5-6, te 18.17 d, P(≤20 d) ≈ 98% (derived)", () => {
    const pert = computePERT(LECTURE3_EX2_ACTIVITIES, computeCPM(LECTURE3_EX2_ACTIVITIES));
    expect(pert.criticalPath).toEqual(LECTURE3_EX2_EXPECTED.criticalPath);
    expect(pert.criticalPathTe).toBeCloseTo(18.17, 2);
    expect(pert.projectSigma).toBeCloseTo(0.898, 3);
    expect(pert.completionProbability(20)).toBeCloseTo(0.9795, 3);
  });
});

describe("validation (PM-05, PM-06)", () => {
  it("accepts the A–K baseline", () => {
    expect(validateActivities(BASELINE_ACTIVITIES)).toEqual([]);
  });
  it("rejects a missing predecessor and names it", () => {
    const issues = validateActivities([activity("A", 5, ["ZZZ"])]);
    expect(issues.some((i) => i.code === "missing-predecessor" && i.message.includes("ZZZ"))).toBe(true);
  });
  it("rejects a self-dependency", () => {
    const issues = validateActivities([activity("A", 5, ["A"])]);
    expect(issues.some((i) => i.code === "self-dependency")).toBe(true);
  });
  it("rejects a cycle and names the cycle", () => {
    const cyclic = [activity("A", 5, ["B"]), activity("B", 5, ["A"])];
    const issues = validateActivities(cyclic);
    const cycle = issues.find((i) => i.code === "cycle");
    expect(cycle).toBeDefined();
    expect(cycle?.message).toMatch(/A → B → A/);
    expect(() => computeCPM(cyclic)).toThrow(/Circular dependency/);
  });
  it("rejects non-positive durations", () => {
    expect(validateActivities([activity("A", 0, [])]).some((i) => i.code === "invalid-duration")).toBe(true);
  });
  it("rejects invalid PERT ordering To > Tm or Tm > Tp", () => {
    const bad = activity("A", 5, [], { optimistic: 9, mostLikely: 5, pessimistic: 7 });
    expect(validateActivities([bad]).some((i) => i.code === "invalid-pert-order")).toBe(true);
  });
  it("rejects crash duration above normal duration and crash cost below normal cost", () => {
    const bad = activity("A", 5, [], { crashDuration: 6, normalCost: 100, crashCost: 50 });
    const codes = validateActivities([bad]).map((i) => i.code);
    expect(codes).toContain("invalid-crash-duration");
    expect(codes).toContain("invalid-crash-cost");
  });
  it("rejects duplicate ids", () => {
    const issues = validateActivities([activity("A", 5, []), activity("A", 3, [])]);
    expect(issues.some((i) => i.code === "duplicate-id")).toBe(true);
  });
});

describe("multiple critical paths", () => {
  it("detects two equal-length critical paths and warns in PERT", () => {
    const network = [
      activity("X", 5, []),
      activity("Y", 5, []),
      activity("Z", 5, ["X", "Y"]),
    ];
    const cpm = computeCPM(network);
    expect(cpm.projectDuration).toBe(10);
    expect(cpm.criticalPaths).toHaveLength(2);
    expect(cpm.criticalPaths).toContainEqual(["X", "Z"]);
    expect(cpm.criticalPaths).toContainEqual(["Y", "Z"]);
    const pert = computePERT(network, cpm);
    expect(pert.multiPathWarning).toMatch(/Multiple critical paths/);
  });
  it("supports multiple start and end activities", () => {
    const network = [
      activity("A", 3, []),
      activity("B", 7, []),
      activity("C", 2, ["A"]),
      activity("D", 1, ["B"]),
    ];
    const cpm = computeCPM(network);
    expect(cpm.projectDuration).toBe(8);
    expect(cpm.criticalPaths).toEqual([["B", "D"]]);
    expect(cpm.byId["A"]?.slack).toBe(3);
    expect(cpm.byId["C"]?.slack).toBe(3);
  });
});

describe("crash slopes and one-day crashing", () => {
  it("slope = (crashCost − normalCost) / (normal − crash duration)", () => {
    expect(crashSlope(BASELINE_ACTIVITIES[0] as Activity)).toBe(8000);
    expect(crashSlope(BASELINE_ACTIVITIES[1] as Activity)).toBe(9000);
    expect(crashSlope(BASELINE_ACTIVITIES[6] as Activity)).toBe(14000);
    expect(crashSlope(BASELINE_ACTIVITIES[2] as Activity)).toBeNull();
  });
  it("crashOneDay on a non-crashable network is impossible", () => {
    const result = crashOneDay([activity("A", 5, [])], { A: 5 });
    expect(result.possible).toBe(false);
  });
});

describe("Lecture 4 — economic crashing (PM-07, PM-26, PM-27)", () => {
  it("reproduces the classroom sequence 20 → 19 → 18 → 17 days", () => {
    let durations: Record<string, number> = {};
    for (const a of LECTURE4_ACTIVITIES) durations[a.id] = a.duration;
    for (const [index, step] of LECTURE4_EXPECTED.classroomSteps.entries()) {
      const result = crashOneDay(LECTURE4_ACTIVITIES, durations);
      expect(result.possible).toBe(true);
      expect(result.crashedActivityIds).toEqual(step.crashed);
      expect(result.stepCost).toBe(step.stepCost);
      expect(result.newDuration).toBe(step.durationAfter);
      durations = result.newDurations ?? durations;
      void index;
    }
  });
  it("the next step after 17 days is the joint crash b+e at $1,100 — uneconomic at $1,000/day", () => {
    let durations: Record<string, number> = {};
    for (const a of LECTURE4_ACTIVITIES) durations[a.id] = a.duration;
    for (let i = 0; i < 3; i++) {
      const r = crashOneDay(LECTURE4_ACTIVITIES, durations);
      durations = r.newDurations ?? durations;
    }
    const next = crashOneDay(LECTURE4_ACTIVITIES, durations);
    expect(next.possible).toBe(true);
    expect(next.crashedActivityIds?.slice().sort()).toEqual(["b", "e"]);
    expect(next.stepCost).toBe(1100);
    expect(next.newDuration).toBe(16);
  });
  it("simulateCrashing: economic optimum 17 days, net +$1,300; technical minimum 15 days", () => {
    const sim = simulateCrashing(LECTURE4_ACTIVITIES, LECTURE4_BENEFIT_PER_DAY);
    expect(sim.baselineDuration).toBe(20);
    expect(sim.economicOptimum?.stepIndex).toBe(3);
    expect(sim.economicOptimum?.duration).toBe(17);
    expect(sim.economicOptimum?.cumulativeNetBenefit).toBe(1300);
    expect(sim.economicOptimum?.cumulativeCost).toBe(1700);
    expect(sim.minimumDuration).toBe(15);
    expect(sim.totalCostAtMinimum).toBe(4000);
    expect(sim.steps).toHaveLength(5);
    expect(sim.steps[3]?.crashedActivityIds.slice().sort()).toEqual(["b", "e"]);
    expect(sim.steps[3]?.netBenefitStep).toBe(-100);
    expect(sim.cumulativeNetBenefitAtMinimum).toBe(1000);
    expect(sim.stopRecommendation).toMatch(/Stop after step 3/);
  });
  it("simulateCrashing with no benefit supplied leaves the optimum unconfirmed", () => {
    const sim = simulateCrashing(LECTURE4_ACTIVITIES, null);
    expect(sim.economicOptimum).toBeNull();
    expect(sim.minimumDuration).toBe(15);
    expect(sim.stopRecommendation).toMatch(/No financial benefit per day/);
  });
});

describe("A–K crashing simulation (PM-28..PM-32)", () => {
  const sim = simulateCrashing(BASELINE_ACTIVITIES, 10000);
  it("17 steps in the workbook order A,B,B,D,D,E,E,J,J,K,I,I,I,G,G,G,G", () => {
    expect(sim.steps).toHaveLength(17);
    expect(sim.steps.map((s) => s.crashedActivityIds.join("+"))).toEqual([
      "A", "B", "B", "D", "D", "E", "E", "J", "J", "K", "I", "I", "I", "G", "G", "G", "G",
    ]);
  });
  it("5-day crash → 67 d at +44,000; 10-day → 62 d at +89,000", () => {
    expect(sim.steps[4]?.durationAfter).toBe(67);
    expect(sim.steps[4]?.cumulativeCost).toBe(44000);
    expect(sim.steps[9]?.durationAfter).toBe(62);
    expect(sim.steps[9]?.cumulativeCost).toBe(89000);
  });
  it("minimum 55 d at +181,000; economic optimum 62 d net +11,000; 55 d nets −11,000", () => {
    expect(sim.minimumDuration).toBe(55);
    expect(sim.totalCostAtMinimum).toBe(181000);
    expect(sim.economicOptimum?.stepIndex).toBe(10);
    expect(sim.economicOptimum?.duration).toBe(62);
    expect(sim.economicOptimum?.cumulativeNetBenefit).toBe(11000);
    expect(sim.cumulativeNetBenefitAtMinimum).toBe(-11000);
  });
  it("the sole critical path stays critical throughout", () => {
    for (const s of sim.steps) {
      expect(s.criticalPathsAfter).toEqual([["A", "B", "D", "E", "G", "I", "J", "K"]]);
    }
  });
  it("without a benefit the technical simulation still reaches 55 days", () => {
    const noBenefit = simulateCrashing(BASELINE_ACTIVITIES, null);
    expect(noBenefit.minimumDuration).toBe(55);
    expect(noBenefit.economicOptimum).toBeNull();
  });
  it("at 15,000/day the optimum is the 55-day minimum (net +74,000)", () => {
    const sim15k = simulateCrashing(BASELINE_ACTIVITIES, 15000);
    expect(sim15k.economicOptimum?.duration).toBe(55);
    expect(sim15k.economicOptimum?.cumulativeNetBenefit).toBe(74000);
  });
  it("at 8,000/day the optimum is 71 days at net 0 (step 1 only)", () => {
    const sim8k = simulateCrashing(BASELINE_ACTIVITIES, 8000);
    expect(sim8k.economicOptimum?.stepIndex).toBe(1);
    expect(sim8k.economicOptimum?.duration).toBe(71);
    expect(sim8k.economicOptimum?.cumulativeNetBenefit).toBe(0);
  });
});
