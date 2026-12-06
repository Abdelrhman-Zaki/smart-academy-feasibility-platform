"use client";
/**
 * Module 9 — Economic time crashing.
 * One day at a time, cheapest critical set first, CPM recomputed after
 * every step. Two objectives are kept apart: the technical minimum
 * (how fast the network can go) and the economic optimum (where the
 * next day saved stops paying for itself).
 *
 * Redesign: the chart plots cumulative cost and cumulative benefit
 * alongside net benefit, with the economic optimum marked; the stop
 * recommendation is derived from the simulation state in the active
 * locale (the engine's English sentence is never rendered); Lecture 4
 * shows BOTH the 17-day economic stop and the 15-day technical minimum
 * as first-class figures (finding E-01), with the slopes-only caveat
 * (E-05) stated plainly.
 */
import { useMemo, useState } from "react";
import {
  CartesianGrid, Legend, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import { simulateCrashing, validateActivities, crashSlope } from "@/lib/engines/scheduling";
import { localizeIssue } from "@/components/scheduling-charts";
import {
  Button, Callout, Card, DataTable, Field, Kpi, NumberInput, PageHeader,
} from "@/components/ui";
import {
  LECTURE4_ACTIVITIES, LECTURE4_BENEFIT_PER_DAY, LECTURE4_EXPECTED,
} from "@/lib/data/classroom";

export default function CrashingPage() {
  const { study, setStudy } = useStudy();
  const { t, formatNumber, formatCurrencyEGP } = useLocale();
  const activities = study.activities;
  const [useBenefit, setUseBenefit] = useState(true);
  const [stepsShown, setStepsShown] = useState<number | null>(null);
  const issues = useMemo(() => validateActivities(activities), [activities]);
  const simulation = useMemo(() => {
    if (issues.length > 0) return null;
    try {
      return simulateCrashing(activities, useBenefit ? study.benefitPerDay : null);
    } catch {
      return null;
    }
  }, [activities, issues, useBenefit, study.benefitPerDay]);

  const l4 = useMemo(() => simulateCrashing(LECTURE4_ACTIVITIES, LECTURE4_BENEFIT_PER_DAY), []);
  const l4Optimum = l4.economicOptimum;

  const money = (n: number | null): string => (n === null ? "—" : formatCurrencyEGP(n));
  const usd = (n: number | null): string =>
    n === null ? "—" : n < 0 ? `−$${formatNumber(Math.abs(n))}` : `$${formatNumber(n)}`;

  const chartData = useMemo(() => {
    if (!simulation) return [];
    const shown = stepsShown === null ? simulation.steps : simulation.steps.slice(0, stepsShown);
    const rows: { step: number; net: number | null; cost: number; benefit: number | null }[] = [
      { step: 0, net: 0, cost: 0, benefit: 0 },
    ];
    for (const s of shown) {
      rows.push({
        step: s.step,
        net: s.cumulativeNetBenefit,
        cost: s.cumulativeCost,
        benefit: s.cumulativeNetBenefit === null ? null : s.cumulativeCost + s.cumulativeNetBenefit,
      });
    }
    return rows;
  }, [simulation, stepsShown]);

  const optimum = simulation?.economicOptimum ?? null;
  const lossIfContinue =
    optimum && simulation && optimum.stepIndex < simulation.steps.length && simulation.cumulativeNetBenefitAtMinimum !== null
      ? simulation.cumulativeNetBenefitAtMinimum - optimum.cumulativeNetBenefit
      : null;

  /** Localised stop recommendation, derived from the simulation state. */
  const stopText = useMemo(() => {
    if (!simulation) return null;
    const c = t.academic.crashing;
    const opt = simulation.economicOptimum;
    if (!useBenefit || opt === null) {
      return c.stopNoBenefit(
        formatNumber(simulation.minimumDuration),
        formatCurrencyEGP(simulation.totalCostAtMinimum),
      );
    }
    if (opt.stepIndex === 0) {
      return c.stopNeverPays(formatCurrencyEGP(study.benefitPerDay), formatNumber(simulation.baselineDuration));
    }
    if (opt.stepIndex === simulation.steps.length) {
      return c.stopAllToMin(
        formatNumber(simulation.minimumDuration),
        formatCurrencyEGP(study.benefitPerDay),
        formatCurrencyEGP(opt.cumulativeNetBenefit),
      );
    }
    const next = simulation.steps[opt.stepIndex];
    return c.stopAfterStep(
      formatNumber(opt.stepIndex),
      formatNumber(opt.duration),
      formatCurrencyEGP(opt.cumulativeNetBenefit),
      next ? next.crashedActivityIds.join(" + ") : "—",
      formatCurrencyEGP(study.benefitPerDay),
      formatNumber(simulation.minimumDuration),
      formatCurrencyEGP(simulation.totalCostAtMinimum),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simulation, useBenefit, study.benefitPerDay, t]);

  const cc = t.academic.crashing;

  return (
    <>
      <PageHeader
        eyebrow={cc.eyebrow}
        title={cc.title}
        description={cc.description}
      />

      {issues.length > 0 && (
        <div className="mb-5">
          <Callout tone="danger" title={t.academic.validation.title}>
            <ul className="list-disc ps-5">
              {issues.map((i, idx) => (
                <li key={idx}>{localizeIssue(i, t)}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}

      <Card title={cc.buildCardTitle} subtitle={cc.buildCardSub}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={cc.benefitLabel} hint={cc.benefitHint}>
            <NumberInput
              value={study.benefitPerDay}
              min={0}
              step={500}
              disabled={!useBenefit}
              onChange={(v) => setStudy((s) => ({ ...s, benefitPerDay: v }))}
              ariaLabel={cc.benefitLabel}
            />
          </Field>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 text-body font-semibold text-ink">
              <input type="checkbox" checked={useBenefit} onChange={(e) => setUseBenefit(e.target.checked)} className="h-4 w-4 accent-primary" />
              {cc.useBenefitLabel}
            </label>
          </div>
        </div>

        {simulation && (
          <div className="mt-5 space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label={cc.baselineLabel} value={`${formatNumber(simulation.baselineDuration)} ${t.academic.common.days}`} sub={cc.baselineSub} tone="navy" />
              <Kpi label={cc.techMinLabel} value={`${formatNumber(simulation.minimumDuration)} ${t.academic.common.days}`} sub={cc.techMinSub(formatCurrencyEGP(simulation.totalCostAtMinimum))} tone="gold" />
              <Kpi
                label={cc.econOptLabel}
                value={optimum ? `${formatNumber(optimum.duration)} ${t.academic.common.days}` : cc.econOptUnconfirmed}
                sub={optimum ? cc.econOptSub(formatNumber(optimum.stepIndex), money(optimum.cumulativeNetBenefit)) : cc.econOptUnconfirmedSub}
                tone="teal"
              />
              <Kpi
                label={cc.netAtMinLabel}
                value={money(simulation.cumulativeNetBenefitAtMinimum)}
                sub={cc.netAtMinSub(formatNumber(simulation.minimumDuration), formatNumber(simulation.steps.length))}
                tone={simulation.cumulativeNetBenefitAtMinimum !== null && simulation.cumulativeNetBenefitAtMinimum >= 0 ? "green" : "accent"}
              />
            </div>

            {stopText && (
              <Callout tone={optimum && optimum.stepIndex < simulation.steps.length ? "success" : "info"} title={cc.stopTitle}>
                <p>{stopText}</p>
              </Callout>
            )}

            {lossIfContinue !== null && lossIfContinue < 0 && optimum && (
              <Callout tone="warning" title={cc.crashAnywayTitle}>
                <p>
                  {cc.crashAnywayBody(
                    formatCurrencyEGP(Math.abs(lossIfContinue)),
                    money(optimum.cumulativeNetBenefit),
                    formatNumber(optimum.duration),
                    money(simulation.cumulativeNetBenefitAtMinimum),
                    formatNumber(simulation.minimumDuration),
                  )}
                </p>
              </Callout>
            )}

            <div className="h-72 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                  <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" />
                  <XAxis dataKey="step" label={{ value: cc.chartX, position: "insideBottom", offset: -4, fontSize: 12, fill: "#667085" }} tick={{ fontSize: 12, fill: "#667085" }} />
                  <YAxis width={90} tick={{ fontSize: 12, fill: "#667085" }} tickFormatter={(v: number) => formatNumber(v)} label={{ value: cc.chartY, angle: -90, position: "insideLeft", fontSize: 12, fill: "#667085" }} />
                  <Tooltip formatter={(value: unknown, name: unknown) => [formatCurrencyEGP(Number(value)), String(name)]} labelFormatter={(step: unknown) => `${cc.stepsLabel}: ${step}`} />
                  <Legend />
                  <Line type="monotone" dataKey="benefit" name={cc.seriesBenefit} stroke="#1F7A4D" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="cost" name={cc.seriesCost} stroke="#172033" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="net" name={cc.seriesNet} stroke="#2855A6" strokeWidth={2.5} dot={{ r: 3, fill: "#2855A6" }} isAnimationActive={false} />
                  {optimum && optimum.stepIndex > 0 && (
                    <ReferenceDot
                      x={optimum.stepIndex}
                      y={optimum.cumulativeNetBenefit}
                      r={6}
                      fill="#2855A6"
                      stroke="#FFFFFF"
                      strokeWidth={2}
                      label={{ value: cc.optimumMarker(formatNumber(optimum.stepIndex), formatNumber(optimum.duration)), position: "top", fontSize: 12, fill: "#2855A6" }}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-caption text-muted">{cc.chartCaption}</p>

            <div className="flex flex-wrap items-end gap-3">
              <div className="w-56">
                <Field label={cc.stepsLabel} hint={cc.stepsHint(formatNumber(stepsShown ?? simulation.steps.length), formatNumber(simulation.steps.length))}>
                  <NumberInput
                    value={stepsShown ?? simulation.steps.length}
                    min={0}
                    max={simulation.steps.length}
                    onChange={(v) => setStepsShown(v >= simulation.steps.length ? null : v)}
                    ariaLabel={cc.stepsLabel}
                  />
                </Field>
              </div>
              <Button variant="secondary" onClick={() => setStepsShown(null)}>{cc.showAll}</Button>
              <Button
                variant="secondary"
                disabled={simulation.economicOptimum === null}
                onClick={() => setStepsShown(simulation.economicOptimum ? simulation.economicOptimum.stepIndex : null)}
              >
                {cc.jumpToOptimum}
              </Button>
            </div>

            <DataTable
              headers={cc.tableHeaders}
              rows={(stepsShown === null ? simulation.steps : simulation.steps.slice(0, stepsShown)).map((s) => [
                String(s.step),
                s.crashedActivityIds.join(" + "),
                cc.durationAfter(formatNumber(s.durationAfter)),
                formatCurrencyEGP(s.stepCost),
                formatCurrencyEGP(s.cumulativeCost),
                money(s.benefit),
                money(s.netBenefitStep),
                money(s.cumulativeNetBenefit),
              ])}
              caption={cc.tableCaption}
            />
            <p className="text-caption leading-relaxed text-muted">
              {cc.workbookRef(
                formatCurrencyEGP(44000),
                formatCurrencyEGP(89000),
                formatCurrencyEGP(10000),
                formatCurrencyEGP(181000),
              )}
            </p>
          </div>
        )}
      </Card>

      {/* Lecture 4 classroom panel */}
      <div className="mt-5">
        <Card title={cc.lecture4Title} subtitle={cc.lecture4Source}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label={cc.l4BaselineLabel} value={`${formatNumber(LECTURE4_EXPECTED.baselineDays)} ${t.academic.common.days}`} sub={cc.l4BaselineSub} tone="navy" />
            <Kpi label={cc.l4EconLabel} value={`${formatNumber(LECTURE4_EXPECTED.economicOptimumDays)} ${t.academic.common.days}`} sub={cc.l4EconSub(formatNumber(LECTURE4_EXPECTED.maxNetBenefit), usd(LECTURE4_EXPECTED.totalBenefitAtOptimum))} tone="teal" />
            <Kpi label={cc.l4TechLabel} value={`${formatNumber(LECTURE4_EXPECTED.technicalMinimumDays)} ${t.academic.common.days}`} sub={cc.l4TechSub(formatNumber(LECTURE4_EXPECTED.totalCostAtTechnicalMinimum))} tone="gold" />
            <Kpi label={cc.l4StopLabel} value="$1,100" sub={cc.l4StopSub} tone="accent" />
          </div>

          <div className="mt-4 space-y-4">
            <Callout tone="info" title={cc.e01Title}>
              <p>{cc.e01Body}</p>
            </Callout>
            <DataTable
              headers={cc.tableHeaders}
              rows={l4.steps.map((s) => [
                String(s.step),
                s.crashedActivityIds.join(" + "),
                cc.durationAfter(formatNumber(s.durationAfter)),
                usd(s.stepCost),
                usd(s.cumulativeCost),
                usd(s.benefit),
                usd(s.netBenefitStep),
                usd(s.cumulativeNetBenefit),
              ])}
              caption={cc.l4TableCaption}
            />
            {l4Optimum && (
              <p className="text-body leading-relaxed text-muted">
                {cc.l4EngineCheck(
                  formatNumber(l4Optimum.stepIndex),
                  formatNumber(l4Optimum.duration),
                  formatNumber(l4Optimum.cumulativeNetBenefit),
                  formatNumber(l4.minimumDuration),
                  formatNumber(l4.totalCostAtMinimum),
                )}
              </p>
            )}
            <Callout tone="warning" title={cc.e05Title}>
              <p>{cc.e05Body}</p>
            </Callout>
            <div>
              <h3 className="mb-2 text-subsection text-ink">{cc.slopesTitle}</h3>
              <DataTable
                headers={cc.slopesHeaders}
                rows={LECTURE4_ACTIVITIES.filter((a) => crashSlope(a) !== null).map((a) => [
                  a.id,
                  `${formatNumber(a.normalDuration)} → ${a.crashDuration === null ? "—" : formatNumber(a.crashDuration)} ${t.academic.common.day}`,
                  usd(crashSlope(a)),
                ])}
              />
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
