"use client";
/**
 * Module 8 — PERT analysis.
 * Te = (To + 4Tm + Tp)/6, σ = (Tp − To)/6, σ² = ((Tp − To)/6)², path
 * variance = Σσ² on the critical path, project σ = √path variance,
 * Z = (target − expected)/σ, probability from the normal CDF.
 * Editing To/Tm/Tp here writes study.activities, so CPM, Gantt, Network
 * and Crashing all see the same values.
 *
 * Redesign: one verdict card carries the four summary figures with the
 * deadline input beside the probability it drives (not orphaned below
 * it); invalid rows name their own error inline; the D1/D2 board
 * discrepancies are warning callouts, not 12px grey footnotes; all
 * formulas render LTR via <Formula> inside FormulaTrace.
 */
import { useMemo, useState } from "react";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import { computeCPM, computePERT, validateActivities } from "@/lib/engines/scheduling";
import { localizeIssue } from "@/components/scheduling-charts";
import {
  Badge, Callout, Card, DataTable, Field, FormulaTrace, Kpi, NumberInput, PageHeader,
} from "@/components/ui";
import {
  LECTURE3_EX1_ACTIVITIES, LECTURE3_EX1_EXPECTED,
  LECTURE3_EX2_ACTIVITIES, LECTURE3_EX2_EXPECTED,
} from "@/lib/data/classroom";
import type { Activity } from "@/lib/types";

/** Western digits for formulas: mathematics stays LTR with 0–9. */
const enNum = (n: number, d = 2): string =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

function PertPanel({ activities, unit, unitLatin, target, expectedLabel }: {
  activities: readonly Activity[];
  unit: string;
  unitLatin: "days" | "weeks";
  target: number;
  expectedLabel: string;
}) {
  const { t, formatNumber, formatPercent } = useLocale();
  const cpm = useMemo(() => {
    try {
      return computeCPM(activities);
    } catch {
      return null;
    }
  }, [activities]);
  const pert = useMemo(() => (cpm ? computePERT(activities, cpm) : null), [activities, cpm]);
  if (!cpm || !pert) return <Callout tone="danger" title={t.academic.validation.pertUnavailableTitle}>{t.academic.validation.pertUnavailableBody}</Callout>;
  const z = pert.zScore(target);
  const p = pert.completionProbability(target);
  const byId = new Map(pert.perActivity.map((r) => [r.id, r]));
  const zText = Number.isFinite(z) ? enNum(z) : z > 0 ? "+∞" : "−∞";
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label={t.academic.pert.expectedLabel} value={`${formatNumber(pert.criticalPathTe, 2)} ${unit}`} sub={t.academic.pert.subCriticalPath(pert.criticalPath.join("–"))} tone="navy" />
        <Kpi label={t.academic.pert.pathVarianceLabel} value={formatNumber(pert.pathVariance, 2)} sub={t.academic.pert.subPathVariance} tone="teal" />
        <Kpi label={t.academic.pert.projectSigmaLabel} value={formatNumber(pert.projectSigma, 2)} sub={t.academic.pert.subSigma} tone="teal" />
        <Kpi label={t.academic.pert.probLabel(formatNumber(target, 2), unit)} value={formatPercent(p, 1)} sub={t.academic.pert.subZ(zText)} tone="green" />
      </div>
      {pert.multiPathWarning && (
        <Callout tone="warning" title={t.academic.validation.multiPathWarningTitle}>
          <p>{t.academic.validation.multiPathWarning(cpm.criticalPaths.length, pert.criticalPath.join("–"))}</p>
        </Callout>
      )}
      <DataTable
        headers={t.academic.pert.panelHeaders}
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
            pert.criticalPath.includes(a.id) ? t.academic.common.yes : t.academic.common.no,
          ];
        })}
        caption={t.academic.pert.panelCaption}
      />
      <FormulaTrace
        formula="Z = (Target − Expected project duration) / Project σ"
        substitution={`Z = (${enNum(target, 0)} − ${enNum(pert.criticalPathTe)}) / ${enNum(pert.projectSigma)}`}
        result={`Z = ${zText} → P(finish by ${enNum(target, 0)} ${unitLatin}) = ${formatPercent(p, 1)}`}
        note={`${expectedLabel} ${t.academic.pert.interpBody}`}
      />
    </div>
  );
}

export default function PertPage() {
  const { study, setStudy } = useStudy();
  const { t, formatNumber, formatPercent } = useLocale();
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
  const zText = z === null ? "—" : Number.isFinite(z) ? enNum(z) : z > 0 ? "+∞" : "−∞";
  const pText = p === null ? "—" : formatPercent(p, 1);

  return (
    <>
      <PageHeader
        eyebrow={t.academic.pert.eyebrow}
        title={t.academic.pert.title}
        description={t.academic.pert.description}
      />

      {pertIssues.length > 0 && (
        <div className="mb-5">
          <Callout tone="danger" title={t.academic.validation.pertTitle}>
            <ul className="list-disc ps-5">
              {pertIssues.map((i, idx) => (
                <li key={idx}>{localizeIssue(i, t)}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}
      {issues.length > pertIssues.length && (
        <div className="mb-5">
          <Callout tone="danger" title={t.academic.validation.otherTitle}>
            <ul className="list-disc ps-5">
              {issues.filter((i) => i.code !== "invalid-pert-order").map((i, idx) => (
                <li key={idx}>{localizeIssue(i, t)}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}

      <Card title={t.academic.pert.buildCardTitle} subtitle={t.academic.pert.buildCardSub}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-table">
            <thead>
              <tr className="border-b border-border text-start">
                {t.academic.pert.headers.map((h, i) => (
                  <th key={i} scope="col" className={`px-3 py-2 font-semibold text-ink-soft ${i === 0 ? "ps-0 text-start" : "text-end"}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activities.map((a) => {
                const r = pert?.perActivity.find((x) => x.id === a.id);
                const invalid = a.optimistic > a.mostLikely || a.mostLikely > a.pessimistic;
                return (
                  <tr key={a.id} className={`border-b border-border last:border-0 ${invalid ? "bg-danger-bg" : ""}`}>
                    <td className="px-3 py-2 ps-0 font-medium text-ink">
                      {a.id} — {a.name}
                      {pert?.criticalPath.includes(a.id) && <Badge tone="navy">{t.academic.common.critical}</Badge>}
                      {invalid && <span className="mt-0.5 block text-caption font-medium text-danger">{t.academic.pert.invalidRow}</span>}
                    </td>
                    <td className="w-24 px-1 py-1.5"><NumberInput value={a.optimistic} min={1} onChange={(v) => updatePert(a.id, "optimistic", v)} ariaLabel={`To ${a.id}`} /></td>
                    <td className="w-24 px-1 py-1.5"><NumberInput value={a.mostLikely} min={1} onChange={(v) => updatePert(a.id, "mostLikely", v)} ariaLabel={`Tm ${a.id}`} /></td>
                    <td className="w-24 px-1 py-1.5"><NumberInput value={a.pessimistic} min={1} onChange={(v) => updatePert(a.id, "pessimistic", v)} ariaLabel={`Tp ${a.id}`} /></td>
                    <td className="px-3 py-2 text-end tnum text-ink-soft">{r ? formatNumber(r.te, 2) : "—"}</td>
                    <td className="px-3 py-2 text-end tnum text-ink-soft">{r ? formatNumber(r.sigma, 2) : "—"}</td>
                    <td className="px-3 py-2 text-end tnum text-ink-soft">{r ? formatNumber(r.variance, 2) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {pert && (
        <div className="mt-5">
          <Card title={t.academic.pert.probCardTitle} subtitle={t.academic.pert.probCardSub}>
            <div className="grid gap-5 lg:grid-cols-5">
              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-4">
                <Kpi label={t.academic.pert.expectedLabel} value={`${formatNumber(pert.criticalPathTe, 2)} ${t.academic.common.days}`} sub={t.academic.pert.subCriticalPath(pert.criticalPath.join("–"))} tone="navy" />
                <Kpi label={t.academic.pert.pathVarianceLabel} value={formatNumber(pert.pathVariance, 2)} sub={t.academic.pert.subPathVariance} tone="teal" />
                <Kpi label={t.academic.pert.projectSigmaLabel} value={formatNumber(pert.projectSigma, 2)} sub={t.academic.pert.subSigma} tone="teal" />
                <Kpi label={t.academic.pert.probLabel(formatNumber(target, 2), t.academic.common.days)} value={pText} sub={t.academic.pert.subZ(zText)} tone="green" />
              </div>
              <div className="lg:col-span-1">
                <Field label={t.academic.pert.targetLabel} hint={t.academic.pert.targetHint}>
                  <NumberInput value={target} min={1} onChange={setTarget} ariaLabel={t.academic.pert.targetLabel} />
                </Field>
              </div>
            </div>
            {pert.multiPathWarning && (
              <div className="mt-4">
                <Callout tone="warning" title={t.academic.validation.multiPathWarningTitle}>
                  <p>{t.academic.validation.multiPathWarning(cpm?.criticalPaths.length ?? 1, pert.criticalPath.join("–"))}</p>
                </Callout>
              </div>
            )}
            <FormulaTrace
              formula="Z = (Target − Expected Duration) / Standard Deviation"
              substitution={`Z = (${enNum(target, 0)} − ${enNum(pert.criticalPathTe)}) / ${enNum(pert.projectSigma)}`}
              result={`Z = ${zText} → P(finish by ${enNum(target, 0)} days) = ${pText}`}
              note={`${t.academic.pert.interpBody} ${t.academic.pert.workbookNote}`}
            />
            <div className="mt-4">
              <Callout tone="info" title={t.academic.pert.interpTitle}>
                <p>{t.academic.pert.interpBody}</p>
              </Callout>
            </div>
          </Card>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title={t.academic.pert.ex1Title} subtitle={t.academic.pert.ex1Source} className="min-w-0">
          <PertPanel
            activities={LECTURE3_EX1_ACTIVITIES}
            unit={t.academic.common.weeks}
            unitLatin="weeks"
            target={LECTURE3_EX1_EXPECTED.targetWeeks}
            expectedLabel={t.academic.pert.ex1Expected(
              LECTURE3_EX1_EXPECTED.criticalPath.join("–"),
              enNum(LECTURE3_EX1_EXPECTED.criticalPathTe),
              formatPercent(LECTURE3_EX1_EXPECTED.jointProbability, 0),
              formatPercent(LECTURE3_EX1_EXPECTED.criticalPathProbability, 0),
            )}
          />
          <div className="mt-4">
            <Callout tone="warning" title={t.academic.pert.dTitle}>
              <p>{t.academic.pert.ex1Note}</p>
            </Callout>
          </div>
        </Card>
        <Card title={t.academic.pert.ex2Title} subtitle={t.academic.pert.ex2Source} className="min-w-0">
          <PertPanel
            activities={LECTURE3_EX2_ACTIVITIES}
            unit={t.academic.common.days}
            unitLatin="days"
            target={LECTURE3_EX2_EXPECTED.targetDays}
            expectedLabel={t.academic.pert.ex2Expected(
              LECTURE3_EX2_EXPECTED.criticalPath.join("–"),
              enNum(LECTURE3_EX2_EXPECTED.criticalPathTe),
            )}
          />
          <div className="mt-4">
            <Callout tone="info" title={t.academic.pert.ex2Title}>
              <p>{t.academic.pert.ex2Note}</p>
            </Callout>
          </div>
        </Card>
      </div>
    </>
  );
}
