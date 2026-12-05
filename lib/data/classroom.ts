/**
 * Classroom datasets — transcribed from the v1.1 workbook sheets
 * (CPM-PERT, PERT-L3, Crashing, Nonlinear, Location-L6) and the original
 * lecture PDFs. Nothing here is invented: every duration, predecessor and
 * three-point estimate comes from the workbook; discrepancies D1–D6 are
 * documented in the source notes and the corrected values are used.
 *
 * Lecture 6 sites and the Lecture 5 nonlinear coefficients already live
 * in baseline.ts — they are re-exported here, not duplicated.
 */
import type { Activity, NonlinearInputs } from "../types";
import {
  BASELINE_TAXI,
  LECTURE6_SITES,
  baselineStudy,
} from "../data/baseline";

export { BASELINE_TAXI, LECTURE6_SITES };

/** Lecture 5 nonlinear cost function (Blueprint §3.3, workbook Nonlinear). */
export const LECTURE5_NONLINEAR: NonlinearInputs = baselineStudy().nonlinear;

/** Lecture 6 working period, weeks (board treats 17 weeks as 4 months for rent). */
export const LECTURE6_WEEKS = 17;

function deterministicActivity(
  id: string,
  name: string,
  description: string,
  duration: number,
  predecessors: string[],
  crash?: { crashDuration: number | null; normalCost: number | null; crashCost: number | null },
): Activity {
  return {
    id,
    name,
    description,
    duration,
    predecessors,
    optimistic: duration,
    mostLikely: duration,
    pessimistic: duration,
    normalDuration: duration,
    crashDuration: crash?.crashDuration ?? null,
    normalCost: crash?.normalCost ?? null,
    crashCost: crash?.crashCost ?? null,
  };
}

function pertActivity(
  id: string,
  name: string,
  description: string,
  predecessors: string[],
  optimistic: number,
  mostLikely: number,
  pessimistic: number,
): Activity {
  const te = (optimistic + 4 * mostLikely + pessimistic) / 6;
  return {
    id,
    name,
    description,
    duration: te,
    predecessors,
    optimistic,
    mostLikely,
    pessimistic,
    normalDuration: te,
    crashDuration: null,
    normalCost: null,
    crashCost: null,
  };
}

/* ------------------------------------------------------------------ */
/* Lecture 1 — bank new branch (Gantt / network, weeks)                */
/* Workbook CPM-PERT rows 27–34. Duration 20 weeks, critical path      */
/* a–d–g. D5/D6: the board's network diagram shows c→g and f→g, so     */
/* LF(c) = LF(f) = LS(g) = 19 and slacks are c 6, f 2 (not 7 and 3).    */
/* ------------------------------------------------------------------ */
export const LECTURE1_SOURCE =
  "Lecture 1 (Project_Management_Lectures.pdf) — bank new branch Gantt/network exercise; workbook CPM-PERT rows 27–34. Sequential total 42 weeks; Gantt total 20 weeks; critical path a–d–g.";
export const LECTURE1_ACTIVITIES: Activity[] = [
  deterministicActivity("a", "Finding place", "Find a place for the new branch.", 8, []),
  deterministicActivity("b", "Interviewing", "Interview staff for the new branch.", 4, []),
  deterministicActivity("c", "Training", "Train the new staff.", 9, ["b"]),
  deterministicActivity("e", "Furniture", "Order and receive furniture.", 6, ["a"]),
  deterministicActivity("d", "Prepare flat", "Prepare the flat for occupation.", 11, ["a"]),
  deterministicActivity("f", "Install equipment", "Install equipment.", 3, ["e"]),
  deterministicActivity("g", "Moving", "Move into the new branch.", 1, ["d", "c", "f"]),
];
export const LECTURE1_EXPECTED = {
  durationWeeks: 20,
  criticalPath: ["a", "d", "g"],
  slacks: { a: 0, b: 6, c: 6, d: 0, e: 2, f: 2, g: 0 } as Record<string, number>,
};

/* ------------------------------------------------------------------ */
/* Lecture 2 — CPM exercise (weeks). "Precedes" in the lecture =       */
/* successor. Workbook CPM-PERT rows 37–50. Duration 33 weeks,         */
/* critical path A–C–D–I–J.                                            */
/* ------------------------------------------------------------------ */
export const LECTURE2_SOURCE =
  "Lecture 2 (Project_Management_Lectures.pdf) — CPM exercise; workbook CPM-PERT rows 37–50. The lecture's 'precedes' column lists successors; predecessors here are the inverse. Duration 33 weeks; critical path A–C–D–I–J.";
export const LECTURE2_ACTIVITIES: Activity[] = [
  deterministicActivity("A", "Activity A", "Lecture 2 CPM exercise.", 5, []),
  deterministicActivity("C", "Activity C", "Lecture 2 CPM exercise.", 8, ["A"]),
  deterministicActivity("D", "Activity D", "Lecture 2 CPM exercise.", 2, ["C"]),
  deterministicActivity("B", "Activity B", "Lecture 2 CPM exercise.", 7, ["A"]),
  deterministicActivity("E", "Activity E", "Lecture 2 CPM exercise.", 3, []),
  deterministicActivity("F", "Activity F", "Lecture 2 CPM exercise.", 6, ["E"]),
  deterministicActivity("I", "Activity I", "Lecture 2 CPM exercise.", 10, ["D", "B"]),
  deterministicActivity("J", "Activity J", "Lecture 2 CPM exercise.", 8, ["I", "F"]),
  deterministicActivity("G", "Activity G", "Lecture 2 CPM exercise.", 1, []),
  deterministicActivity("H", "Activity H", "Lecture 2 CPM exercise.", 2, ["G"]),
  deterministicActivity("K", "Activity K", "Lecture 2 CPM exercise.", 17, ["H"]),
];
export const LECTURE2_EXPECTED = {
  durationWeeks: 33,
  criticalPath: ["A", "C", "D", "I", "J"],
  slacks: { A: 0, B: 3, C: 0, D: 0, E: 16, F: 16, G: 13, H: 13, I: 0, J: 0, K: 13 } as Record<string, number>,
};

/* ------------------------------------------------------------------ */
/* Lecture 3 — PERT Ex 1 (weeks). Workbook PERT-L3 rows 4–13.          */
/* Paths a-f-g-c, a-b-c (critical), d-e-c. D1: the board's f-row Te     */
/* cell reads 12.17, but the board's own path total 22.17 uses 6.83 —   */
/* 6.83 is used here. D2: the board's d-row σ² cell is unclear; 0.11   */
/* is used, as the board's σ_path 0.78 requires it. Joint probability  */
/* (lecture method, product of path probabilities) = 88% at 26 weeks;  */
/* critical-path-only probability is also 88%.                         */
/* ------------------------------------------------------------------ */
export const LECTURE3_EX1_SOURCE =
  "Lecture 3 Ex 1 (Project_Management_Lectures.pdf) — PERT paths a-f-g-c, a-b-c, d-e-c; workbook PERT-L3 rows 4–13. Discrepancies D1 (f Te cell 12.17 → 6.83) and D2 (d σ² unclear → 0.11) — corrected values used, as-written values kept in the blueprint.";
export const LECTURE3_EX1_ACTIVITIES: Activity[] = [
  pertActivity("a", "Activity a", "PERT Ex 1 — path a-b-c / a-f-g-c.", [], 7, 9, 12),
  pertActivity("f", "Activity f", "PERT Ex 1 — path a-f-g-c.", ["a"], 5, 7, 8),
  pertActivity("g", "Activity g", "PERT Ex 1 — path a-f-g-c.", ["f"], 2, 3, 4),
  pertActivity("b", "Activity b", "PERT Ex 1 — path a-b-c.", ["a"], 10, 12, 15),
  pertActivity("d", "Activity d", "PERT Ex 1 — path d-e-c.", [], 4, 5, 6),
  pertActivity("e", "Activity e", "PERT Ex 1 — path d-e-c.", ["d"], 8, 9, 11),
  pertActivity("c", "Activity c", "PERT Ex 1 — common terminal activity.", ["b", "g", "e"], 2, 3, 5),
];
export const LECTURE3_EX1_EXPECTED = {
  criticalPath: ["a", "b", "c"],
  criticalPathTe: 24.5,
  targetWeeks: 26,
  jointProbability: 0.88,
  criticalPathProbability: 0.88,
};

/* ------------------------------------------------------------------ */
/* Lecture 3 — PERT Ex 2 (days, node pairs). Workbook PERT-L3          */
/* rows 25–45. Critical path 1-2-5-6, te 18.17 d, P(≤20 d) ≈ 98% —    */
/* the classroom sheet asks for P(20 days) but does not show the final */
/* step; 98% is a derived verification, not a board value.             */
/* ------------------------------------------------------------------ */
export const LECTURE3_EX2_SOURCE =
  "Lecture 3 Ex 2 (Project_Management_Lectures.pdf) — PERT network by node pairs; workbook PERT-L3 rows 25–45. Critical path 1-2-5-6, te 18.17 days. P(≤20 days) ≈ 98% is a derived verification — the classroom sheet states the question but not the final step.";
export const LECTURE3_EX2_ACTIVITIES: Activity[] = [
  pertActivity("1-2", "Activity 1–2", "PERT Ex 2 — node pair 1–2.", [], 6, 8, 10),
  pertActivity("1-3", "Activity 1–3", "PERT Ex 2 — node pair 1–3.", [], 6, 6, 7),
  pertActivity("1-4", "Activity 1–4", "PERT Ex 2 — node pair 1–4.", [], 4, 6, 12),
  pertActivity("2-5", "Activity 2–5", "PERT Ex 2 — node pair 2–5.", ["1-2"], 5, 6, 8),
  pertActivity("3-5", "Activity 3–5", "PERT Ex 2 — node pair 3–5.", ["1-3"], 6, 7, 9),
  pertActivity("3-6", "Activity 3–6", "PERT Ex 2 — node pair 3–6.", ["1-3"], 8, 11, 14),
  pertActivity("4-6", "Activity 4–6", "PERT Ex 2 — node pair 4–6.", ["1-4"], 7, 10, 14),
  pertActivity("5-6", "Activity 5–6", "PERT Ex 2 — node pair 5–6.", ["2-5", "3-5"], 3, 4, 5),
];
export const LECTURE3_EX2_EXPECTED = {
  criticalPath: ["1-2", "2-5", "5-6"],
  criticalPathTe: 18.17,
  targetDays: 20,
  probability: 0.9795,
};

/* ------------------------------------------------------------------ */
/* Lecture 4 — economic time crashing (days, dollars). Workbook        */
/* Crashing rows 18–26. Paths a–b–f = 18 d, c–d–e–f = 20 d (critical).  */
/* Benefit $1,000/day. The board gives cost SLOPES only ($/day);       */
/* absolute normal/crash costs are not on the board, so they are       */
/* represented as normal $0 / crash $slope×days-saved — the slopes     */
/* reproduce exactly and no absolute cost is invented as a board fact. */
/* Classroom sequence: crash c → 19 d, crash e → 18 d, crash f → 17 d; */
/* stop — cheapest joint crash (b+e) $1,100/day > $1,000 benefit.      */
/* Maximum profit $1,300. NOTE: 17 days is the classroom/economic      */
/* stopping point, NOT the technical minimum — the network can reach   */
/* 15 days (b→8, d→3, e→7) at +$4,000. The workbook labels 17 days    */
/* "Minimum duration" (PM-26); the engine reports the true technical   */
/* minimum separately. See the implementation report.                  */
/* ------------------------------------------------------------------ */
export const LECTURE4_SOURCE =
  "Lecture 4 (Project_Management_Lectures.pdf) — economic time crashing; workbook Crashing rows 18–26. Benefit $1,000/day. Board gives slopes only; absolute costs represented as $0 normal / $slope×days crash so slopes reproduce exactly.";
export const LECTURE4_BENEFIT_PER_DAY = 1000;
export const LECTURE4_ACTIVITIES: Activity[] = [
  deterministicActivity("a", "Activity a", "Cannot crash (6 → 6 days; cost/day crossed out on the board).", 6, [], { crashDuration: 6, normalCost: null, crashCost: null }),
  deterministicActivity("b", "Activity b", "Lecture 4 crashing exercise.", 10, ["a"], { crashDuration: 8, normalCost: 0, crashCost: 1000 }),
  deterministicActivity("c", "Activity c", "Lecture 4 crashing exercise.", 5, [], { crashDuration: 4, normalCost: 0, crashCost: 300 }),
  deterministicActivity("d", "Activity d", "Lecture 4 crashing exercise.", 4, ["c"], { crashDuration: 1, normalCost: 0, crashCost: 2100 }),
  deterministicActivity("e", "Activity e", "Lecture 4 crashing exercise.", 9, ["d"], { crashDuration: 7, normalCost: 0, crashCost: 1200 }),
  deterministicActivity("f", "Activity f", "Lecture 4 crashing exercise.", 2, ["b", "e"], { crashDuration: 1, normalCost: 0, crashCost: 800 }),
];
export const LECTURE4_EXPECTED = {
  baselineDays: 20,
  classroomSteps: [
    { crashed: ["c"], durationAfter: 19, stepCost: 300 },
    { crashed: ["e"], durationAfter: 18, stepCost: 600 },
    { crashed: ["f"], durationAfter: 17, stepCost: 800 },
  ],
  economicOptimumDays: 17,
  maxNetBenefit: 1300,
  totalBenefitAtOptimum: 3000,
  /** True technical minimum (continuing past the economic stop): 15 days. */
  technicalMinimumDays: 15,
  totalCostAtTechnicalMinimum: 4000,
};
