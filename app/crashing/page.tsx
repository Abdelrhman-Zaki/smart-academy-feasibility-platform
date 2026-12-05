"use client";
/**
 * Module 9 — Economic time crashing.
 * One day at a time, cheapest critical set first, CPM recomputed after
 * every step. Two objectives are kept apart: the technical minimum
 * (how fast the network can go) and the economic optimum (where the
 * next day saved stops paying for itself).
 */
import { useMemo, useState } from "react";
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useStudy } from "@/lib/store";
import { simulateCrashing, validateActivities, crashSlope } from "@/lib/engines/scheduling";
import { formatEGP, formatNumber } from "@/lib/types";
import {
  Button, Callout, Card, DataTable, Field, Kpi, NumberInput, PageHeader,
} from "@/components/ui";
import {
  LECTURE4_ACTIVITIES, LECTURE4_BENEFIT_PER_DAY, LECTURE4_EXPECTED, LECTURE4_SOURCE,
} from "@/lib/data/classroom";

function money(n: number | null): string {
  if (n === null) return "—";
  return `${n < 0 ? "−" : ""}${formatEGP(Math.abs(n))}`;
}

export default function CrashingPage() {
  const { study, setStudy } = useStudy();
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

  const chartData = useMemo(() => {
    if (!simulation) return [];
    const shown = stepsShown === null ? simulation.steps : simulation.steps.slice(0, stepsShown);
    const rows: { step: number; net: number | null; duration: number }[] = [
      { step: 0, net: 0, duration: simulation.baselineDuration },
    ];
    for (const s of shown) {
      rows.push({ step: s.step, net: s.cumulativeNetBenefit, duration: s.durationAfter });
    }
    return rows;
  }, [simulation, stepsShown]);

  const optimum = simulation?.economicOptimum ?? null;
  const lossIfContinue =
    optimum && simulation && optimum.stepIndex < simulation.steps.length && simulation.cumulativeNetBenefitAtMinimum !== null
      ? simulation.cumulativeNetBenefitAtMinimum - optimum.cumulativeNetBenefit
      : null;

  return (
    <>
      <PageHeader
        eyebrow="Module 9 · Economic Time Crashing"
        title="Time Crashing"
        description="Crash one day at a time — the cheapest activity (or set of activities, when several paths are critical) first — and recompute the critical path after every step. Crashing stops paying the moment the next day costs more than it saves."
      />

      {issues.length > 0 && (
        <div className="mb-5">
          <Callout tone="danger" title="Crashing is paused — the activity set has validation errors">
            <ul className="list-disc pl-5">
              {issues.map((i, idx) => (
                <li key={idx}>{i.message}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}

      <Card title="A–K build — economic crashing" subtitle="Benefit per day saved is an owner-set input (OD-09). Change it and the optimum moves with it.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Financial benefit per day saved (EGP)" hint="Illustrative — owner-set input (OD-09). No verified value exists yet; the default EGP 10,000/day is illustrative.">
            <NumberInput
              value={study.benefitPerDay}
              min={0}
              step={500}
              disabled={!useBenefit}
              onChange={(v) => setStudy((s) => ({ ...s, benefitPerDay: v }))}
              ariaLabel="Financial benefit per day saved in EGP"
            />
          </Field>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 text-[13px] font-semibold text-navy">
              <input type="checkbox" checked={useBenefit} onChange={(e) => setUseBenefit(e.target.checked)} className="h-4 w-4 accent-[#0E7C7B]" />
              Use a benefit per day (uncheck to see technical crashing only — the economic optimum is then unconfirmed, never invented)
            </label>
          </div>
        </div>

        {simulation && (
          <div className="mt-5 space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label="Baseline duration" value={`${simulation.baselineDuration} days`} sub="Before any crashing" tone="navy" />
              <Kpi label="Technical minimum" value={`${simulation.minimumDuration} days`} sub={`Extra cost ${formatEGP(simulation.totalCostAtMinimum)}`} tone="gold" />
              <Kpi
                label="Economic optimum"
                value={optimum ? `${optimum.duration} days` : "Unconfirmed"}
                sub={optimum ? `Stop after step ${optimum.stepIndex} · net ${money(optimum.cumulativeNetBenefit)}` : "No benefit per day supplied"}
                tone="teal"
              />
              <Kpi
                label="Net benefit at minimum"
                value={money(simulation.cumulativeNetBenefitAtMinimum)}
                sub={`At ${simulation.minimumDuration} days, ${simulation.steps.length} steps`}
                tone={simulation.cumulativeNetBenefitAtMinimum !== null && simulation.cumulativeNetBenefitAtMinimum >= 0 ? "green" : "accent"}
              />
            </div>

            <Callout tone={optimum && optimum.stepIndex < simulation.steps.length ? "success" : "info"} title="Stop recommendation">
              <p>{simulation.stopRecommendation}</p>
            </Callout>

            {lossIfContinue !== null && lossIfContinue < 0 && optimum && (
              <Callout tone="warning" title="Crash anyway — the loss, stated before you accept it">
                <p>
                  Crashing past the economic optimum to the {simulation.minimumDuration}-day technical minimum gives up{" "}
                  {formatEGP(Math.abs(lossIfContinue))} of net benefit (net falls from {money(optimum.cumulativeNetBenefit)} at{" "}
                  {optimum.duration} days to {money(simulation.cumulativeNetBenefitAtMinimum)} at {simulation.minimumDuration} days).
                  Only do this if the earlier finish is worth that loss for reasons outside this calculation.
                </p>
              </Callout>
            )}

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                  <CartesianGrid stroke="#D5DEE6" strokeDasharray="3 3" />
                  <XAxis dataKey="step" label={{ value: "Crashing step (days crashed)", position: "insideBottom", offset: -4, fontSize: 12, fill: "#5B6B7A" }} tick={{ fontSize: 12, fill: "#5B6B7A" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#5B6B7A" }} tickFormatter={(v: number) => formatNumber(v)} />
                  <Tooltip formatter={(value: unknown, name: unknown) => [`${formatEGP(Number(value))}`, name === "net" ? "Cumulative net benefit" : String(name)]} labelFormatter={(step: unknown) => `After step ${step}`} />
                  <Line type="monotone" dataKey="net" name="net" stroke="#0E7C7B" strokeWidth={2} dot={{ r: 3, fill: "#0E7C7B" }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[12px] text-slate-custom">Cumulative net benefit vs days crashed. The peak is the economic optimum; the curve falls after it.</p>

            <div className="flex flex-wrap items-end gap-3">
              <div className="w-56">
                <Field label="Step through the simulation" hint={`Reveal steps 1–${stepsShown ?? simulation.steps.length} of ${simulation.steps.length}. Leave blank to show all steps.`}>
                  <NumberInput
                    value={stepsShown ?? simulation.steps.length}
                    min={0}
                    max={simulation.steps.length}
                    onChange={(v) => setStepsShown(v >= simulation.steps.length ? null : v)}
                    ariaLabel="Number of crashing steps to show"
                  />
                </Field>
              </div>
              <Button variant="secondary" onClick={() => setStepsShown(null)}>Show all steps</Button>
              <Button
                variant="secondary"
                disabled={simulation.economicOptimum === null}
                onClick={() => setStepsShown(simulation.economicOptimum ? simulation.economicOptimum.stepIndex : null)}
              >
                Jump to economic optimum
              </Button>
            </div>

            <DataTable
              headers={["Step", "Crashed", "Duration after", "Step cost", "Cumulative cost", "Benefit", "Net / step", "Cumulative net"]}
              rows={(stepsShown === null ? simulation.steps : simulation.steps.slice(0, stepsShown)).map((s) => [
                String(s.step),
                s.crashedActivityIds.join(" + "),
                `${s.durationAfter} d`,
                formatEGP(s.stepCost),
                formatEGP(s.cumulativeCost),
                money(s.benefit),
                money(s.netBenefitStep),
                money(s.cumulativeNetBenefit),
              ])}
              caption="Each step crashes one day off every current critical path at the lowest possible cost, then recomputes CPM. Slope = (crash cost − normal cost) / (normal − crash duration)."
            />
            <p className="text-[12px] leading-relaxed text-slate-custom">
              Workbook reference: 5-day crash {formatEGP(44000)} → 67 d; 10-day crash {formatEGP(89000)} → 62 d (optimum at {formatEGP(10000)}/day);
              minimum 55 d at {formatEGP(181000)}. C, F and H are not crashable (no crash data defined).
            </p>
          </div>
        )}
      </Card>

      {/* Lecture 4 classroom panel */}
      <div className="mt-5">
        <Card title="Classroom — Lecture 4: economic time crashing" subtitle={LECTURE4_SOURCE}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label="Baseline" value={`${LECTURE4_EXPECTED.baselineDays} days`} sub="Paths a–b–f 18 d · c–d–e–f 20 d (critical)" tone="navy" />
            <Kpi label="Classroom / economic stop" value={`${LECTURE4_EXPECTED.economicOptimumDays} days`} sub={`Net +$${formatNumber(LECTURE4_EXPECTED.maxNetBenefit)} · benefit $${formatNumber(LECTURE4_EXPECTED.totalBenefitAtOptimum)}`} tone="teal" />
            <Kpi label="Technical minimum" value={`${LECTURE4_EXPECTED.technicalMinimumDays} days`} sub={`Net +$1,000 · cost +$${formatNumber(LECTURE4_EXPECTED.totalCostAtTechnicalMinimum)}`} tone="gold" />
            <Kpi label="Stop rule" value="Joint crash $1,100" sub="b+e costs $1,100/day > $1,000 benefit — stop" tone="accent" />
          </div>

          <div className="mt-4 space-y-4">
            <Callout tone="info" title="Two different answers — do not confuse them (finding E-01)">
              <p>
                <strong>17 days is the classroom / economic stopping point</strong> (net +$1,300): after step 3 both paths are critical and the
                cheapest joint crash (b+e) costs $1,100/day, more than the $1,000/day benefit. <strong>The technical minimum is 15 days</strong>{" "}
                (net +$1,000): continuing with b+e → 16 d, then b+d → 15 d. No further reduction is possible — path a–b–f has a floor of
                6+8+1 = 15 (a cannot crash, b at its 8-day floor, f at its 1-day floor). The economic optimum stays 17 days because
                +$1,300 &gt; +$1,000. The workbook labels 17 days &ldquo;Minimum duration&rdquo;; that label describes the classroom stop, not the
                technical minimum.
              </p>
            </Callout>
            <DataTable
              headers={["Step", "Crashed", "Duration after", "Step cost", "Cumulative cost", "Benefit", "Net / step", "Cumulative net"]}
              rows={l4.steps.map((s) => [
                String(s.step),
                s.crashedActivityIds.join(" + "),
                `${s.durationAfter} d`,
                `$${formatNumber(s.stepCost)}`,
                `$${formatNumber(s.cumulativeCost)}`,
                money(s.benefit).replace("EGP", "$"),
                money(s.netBenefitStep).replace("EGP", "$"),
                money(s.cumulativeNetBenefit).replace("EGP", "$"),
              ])}
              caption="Full simulation at $1,000/day benefit. Steps 1–3 are the classroom sequence (20→19→18→17); steps 4–5 continue to the technical minimum (16→15)."
            />
            {l4Optimum && (
              <p className="text-[13px] leading-relaxed text-slate-custom">
                Engine check: economic optimum at step {l4Optimum.stepIndex} ({l4Optimum.duration} days, net +${formatNumber(l4Optimum.cumulativeNetBenefit)});
                technical minimum {l4.minimumDuration} days at +${formatNumber(l4.totalCostAtMinimum)}.
                Activity a cannot crash (6 → 6 days; its cost/day is crossed out on the board). The board gives crash <em>slopes</em> only
                (b 500, c 300, d 700, e 600, f 800 $/day); absolute normal/crash costs are not on the board — the engine represents them as
                $0 normal / $slope×days crash so the slopes reproduce exactly (finding E-05).
              </p>
            )}
            <div>
              <h3 className="mb-2 text-[13px] font-semibold text-navy">Crash slopes (classroom)</h3>
              <DataTable
                headers={["Activity", "Normal → crash", "Slope ($/day)"]}
                rows={LECTURE4_ACTIVITIES.filter((a) => crashSlope(a) !== null).map((a) => [
                  a.id,
                  `${a.normalDuration} → ${a.crashDuration ?? "—"} d`,
                  `$${formatNumber(crashSlope(a) ?? 0)}`,
                ])}
              />
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
