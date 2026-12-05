"use client";
/**
 * Module 8 — PERT analysis.
 * Te = (To + 4Tm + Tp)/6, σ = (Tp − To)/6, σ² = ((Tp − To)/6)², path
 * variance = Σσ² on the critical path, project σ = √path variance,
 * Z = (target − expected)/σ, probability from the normal CDF.
 * Editing To/Tm/Tp here writes study.activities, so CPM, Gantt, Network
 * and Crashing all see the same values.
 */
import { useMemo, useState } from "react";
import { useStudy } from "@/lib/store";
import { computeCPM, computePERT, validateActivities } from "@/lib/engines/scheduling";
import { formatNumber, formatPct } from "@/lib/types";
import {
  Badge, Callout, Card, DataTable, Field, FormulaTrace, Kpi, NumberInput, PageHeader,
} from "@/components/ui";
import {
  LECTURE3_EX1_ACTIVITIES, LECTURE3_EX1_EXPECTED, LECTURE3_EX1_SOURCE,
  LECTURE3_EX2_ACTIVITIES, LECTURE3_EX2_EXPECTED, LECTURE3_EX2_SOURCE,
} from "@/lib/data/classroom";
import type { Activity } from "@/lib/types";

function PertPanel({ activities, unit, target, expectedLabel }: {
  activities: readonly Activity[];
  unit: string;
  target: number;
  expectedLabel: string;
}) {
  const cpm = useMemo(() => {
    try {
      return computeCPM(activities);
    } catch {
      return null;
    }
  }, [activities]);
  const pert = useMemo(() => (cpm ? computePERT(activities, cpm) : null), [activities, cpm]);
  if (!cpm || !pert) return <Callout tone="danger" title="PERT unavailable">The activity set is not a valid schedule.</Callout>;
  const z = pert.zScore(target);
  const p = pert.completionProbability(target);
  const byId = new Map(pert.perActivity.map((r) => [r.id, r]));
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Expected duration" value={`${formatNumber(pert.criticalPathTe, 2)} ${unit}`} sub={`Σ Te over ${pert.criticalPath.join("–")}`} tone="navy" />
        <Kpi label="Path variance" value={formatNumber(pert.pathVariance, 2)} sub="Σ σ² over the critical path" tone="teal" />
        <Kpi label="Project σ" value={formatNumber(pert.projectSigma, 2)} sub="√ path variance" tone="teal" />
        <Kpi label={`P(≤ ${target} ${unit})`} value={formatPct(p, 1)} sub={`Z = ${Number.isFinite(z) ? z.toFixed(2) : z > 0 ? "+∞" : "−∞"}`} tone="green" />
      </div>
      {pert.multiPathWarning && (
        <Callout tone="warning" title="Multiple critical paths — treat this probability with caution">
          <p>{pert.multiPathWarning}</p>
        </Callout>
      )}
      <DataTable
        headers={["Activity", "To", "Tm", "Tp", "Te", "σ", "σ²", "On critical path"]}
        rows={activities.map((a) => {
          const r = byId.get(a.id);
          return [
            a.id,
            formatNumber(a.optimistic, 2),
            formatNumber(a.mostLikely, 2),
            formatNumber(a.pessimistic, 2),
            formatNumber(r?.te ?? 0, 2),
            formatNumber(r?.sigma ?? 0, 2),
            formatNumber(r?.variance ?? 0, 2),
            pert.criticalPath.includes(a.id) ? "Yes" : "No",
          ];
        })}
        caption="Te = (To + 4Tm + Tp) / 6 · σ = (Tp − To) / 6 · σ² = ((Tp − To) / 6)²."
      />
      <FormulaTrace
        formula="Z = (Target − Expected project duration) / Project σ"
        substitution={`Z = (${target} − ${formatNumber(pert.criticalPathTe, 2)}) / ${formatNumber(pert.projectSigma, 2)}`}
        result={`Z = ${Number.isFinite(z) ? z.toFixed(2) : "±∞"} → P(finish by ${target} ${unit}) = ${formatPct(p, 1)}`}
        note={`${expectedLabel} This probability comes from the normal approximation applied to the selected critical path only. It assumes activity times are independent and that the critical path does not change as durations vary — if a near-critical path becomes critical, the true probability is lower.`}
      />
    </div>
  );
}

export default function PertPage() {
  const { study, setStudy } = useStudy();
  const activities = study.activities;
  const issues = useMemo(() => validateActivities(activities), [activities]);
  const cpm = useMemo(() => {
    if (issues.length > 0) return null;
    try {
      return computeCPM(activities);
    } catch {
      return null;
    }
  }, [activities, issues]);
  const pert = useMemo(() => (cpm ? computePERT(activities, cpm) : null), [activities, cpm]);
  const [target, setTarget] = useState<number>(() => {
    const initial = pert ? Math.ceil(pert.criticalPathTe / 5) * 5 : 75;
    return initial;
  });
  const pertIssues = issues.filter((i) => i.code === "invalid-pert-order");

  const updatePert = (id: string, field: "optimistic" | "mostLikely" | "pessimistic", value: number): void => {
    setStudy((s) => ({
      ...s,
      activities: s.activities.map((a) => (a.id === id ? { ...a, [field]: value } : a)),
    }));
  };

  const z = pert ? pert.zScore(target) : null;
  const p = pert ? pert.completionProbability(target) : null;

  return (
    <>
      <PageHeader
        eyebrow="Module 8 · PERT Analysis"
        title="PERT Analysis"
        description="Three-point estimates for the A–K build. The critical path is the deterministic CPM path; PERT puts a distribution on it. Edit any To / Tm / Tp below and the expected duration, variance and deadline probability recompute."
      />

      {pertIssues.length > 0 && (
        <div className="mb-5">
          <Callout tone="danger" title="Invalid PERT ordering — To ≤ Tm ≤ Tp is required">
            <ul className="list-disc pl-5">
              {pertIssues.map((i, idx) => (
                <li key={idx}>{i.message}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}
      {issues.length > pertIssues.length && (
        <div className="mb-5">
          <Callout tone="danger" title="Other schedule errors">
            <ul className="list-disc pl-5">
              {issues.filter((i) => i.code !== "invalid-pert-order").map((i, idx) => (
                <li key={idx}>{i.message}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}

      <Card title="A–K build — three-point estimates" subtitle="Edit To / Tm / Tp in place. Te, σ and σ² update from the engine.">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-line text-left">
                <th scope="col" className="px-3 py-2 font-semibold text-navy-700">Activity</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold text-navy-700">To</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold text-navy-700">Tm</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold text-navy-700">Tp</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold text-navy-700">Te</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold text-navy-700">σ</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold text-navy-700">σ²</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((a) => {
                const r = pert?.perActivity.find((x) => x.id === a.id);
                const invalid = a.optimistic > a.mostLikely || a.mostLikely > a.pessimistic;
                return (
                  <tr key={a.id} className={`border-b border-navy-100 last:border-0 ${invalid ? "bg-accent-100/60" : ""}`}>
                    <td className="px-3 py-2 font-medium text-navy">
                      {a.id} — {a.name}
                      {pert?.criticalPath.includes(a.id) && <Badge tone="teal">Critical</Badge>}
                    </td>
                    <td className="w-24 px-1 py-1.5"><NumberInput value={a.optimistic} min={1} onChange={(v) => updatePert(a.id, "optimistic", v)} ariaLabel={`Optimistic duration for ${a.id}`} /></td>
                    <td className="w-24 px-1 py-1.5"><NumberInput value={a.mostLikely} min={1} onChange={(v) => updatePert(a.id, "mostLikely", v)} ariaLabel={`Most likely duration for ${a.id}`} /></td>
                    <td className="w-24 px-1 py-1.5"><NumberInput value={a.pessimistic} min={1} onChange={(v) => updatePert(a.id, "pessimistic", v)} ariaLabel={`Pessimistic duration for ${a.id}`} /></td>
                    <td className="px-3 py-2 text-right tabular-nums text-navy-700">{r ? formatNumber(r.te, 2) : "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-navy-700">{r ? formatNumber(r.sigma, 2) : "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-navy-700">{r ? formatNumber(r.variance, 2) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {pert && (
        <div className="mt-5">
          <Card title="Deadline probability — A–K build" subtitle="Target duration is your deadline. Z and the probability come from the normal CDF.">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label="Expected duration" value={`${formatNumber(pert.criticalPathTe, 2)} days`} sub={`Critical path ${pert.criticalPath.join("–")}`} tone="navy" />
              <Kpi label="Path variance" value={formatNumber(pert.pathVariance, 2)} sub="Σ σ² on the critical path" tone="teal" />
              <Kpi label="Project σ" value={formatNumber(pert.projectSigma, 2)} sub="√ path variance" tone="teal" />
              <Kpi label={`P(≤ ${target} days)`} value={p !== null ? formatPct(p, 1) : "—"} sub={z !== null ? `Z = ${Number.isFinite(z) ? z.toFixed(2) : z > 0 ? "+∞" : "−∞"}` : ""} tone="green" />
            </div>
            {pert.multiPathWarning && (
              <div className="mt-4">
                <Callout tone="warning" title="Multiple critical paths — treat this probability with caution">
                  <p>{pert.multiPathWarning}</p>
                </Callout>
              </div>
            )}
            <div className="mt-4 max-w-xs">
              <Field label="Target duration (days)" hint="Your deadline for the build.">
                <NumberInput value={target} min={1} onChange={setTarget} ariaLabel="Target duration in days" />
              </Field>
            </div>
            <FormulaTrace
              formula="Z = (Target − Expected project duration) / Project σ"
              substitution={`Z = (${target} − ${formatNumber(pert.criticalPathTe, 2)}) / ${formatNumber(pert.projectSigma, 2)}`}
              result={`Z = ${z !== null && Number.isFinite(z) ? z.toFixed(2) : "±∞"} → P(finish by ${target} days) = ${p !== null ? formatPct(p, 1) : "—"}`}
              note="Plain reading: on the stated assumptions there is roughly this chance of finishing by the target. The normal approximation uses the selected critical path only; near-critical paths can also delay the project, so the figure is an upper bound, not a guarantee. The workbook expects 73.50 days, σ 2.72, P(≤75 d) = 70.9% and P(≤70 d) = 9.9%."
            />
          </Card>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title="Classroom — Lecture 3, Ex 1 (weeks)" subtitle={LECTURE3_EX1_SOURCE}>
          <PertPanel
            activities={LECTURE3_EX1_ACTIVITIES}
            unit="weeks"
            target={LECTURE3_EX1_EXPECTED.targetWeeks}
            expectedLabel={`Expected: critical path ${LECTURE3_EX1_EXPECTED.criticalPath.join("–")}, te ${LECTURE3_EX1_EXPECTED.criticalPathTe}; lecturer's joint probability (product of path probabilities) at 26 weeks = ${formatPct(LECTURE3_EX1_EXPECTED.jointProbability, 0)}; critical-path-only probability is also ${formatPct(LECTURE3_EX1_EXPECTED.criticalPathProbability, 0)}.`}
          />
          <p className="mt-3 text-[12px] leading-relaxed text-slate-custom">
            Discrepancies D1/D2 (blueprint §3.5): the board&apos;s f-row Te cell reads 12.17 but its own path total 22.17 uses 6.83 — 6.83 is used here;
            the d-row σ² cell is unclear in the scan and 0.11 is used, as the board&apos;s σ_path 0.78 requires it.
          </p>
        </Card>
        <Card title="Classroom — Lecture 3, Ex 2 (days)" subtitle={LECTURE3_EX2_SOURCE}>
          <PertPanel
            activities={LECTURE3_EX2_ACTIVITIES}
            unit="days"
            target={LECTURE3_EX2_EXPECTED.targetDays}
            expectedLabel={`Expected: critical path ${LECTURE3_EX2_EXPECTED.criticalPath.join("–")}, te ${LECTURE3_EX2_EXPECTED.criticalPathTe} days. P(≤20 days) ≈ 98% is a DERIVED verification — the classroom sheet asks for P(20 days) but does not show the final step.`}
          />
          <p className="mt-3 text-[12px] leading-relaxed text-slate-custom">
            The 98% figure is computed here from the lecture&apos;s own three-point estimates; it is not a value written on the board.
          </p>
        </Card>
      </div>
    </>
  );
}
