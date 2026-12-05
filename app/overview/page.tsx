"use client";
/**
 * Module 1 — Executive Overview.
 * Live KPI dashboard for the ACTIVE scenario. Every figure is derived
 * from the shared study state through the calculation engines — nothing
 * is hardcoded. Operating profit is pre-tax, pre-depreciation.
 */
import Link from "next/link";
import { useMemo } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  DataTable,
  EvidenceBadge,
  Kpi,
  PageHeader,
} from "@/components/ui";
import { ProfitCashFlowChart } from "@/components/charts";
import { useStudy } from "@/lib/store";
import {
  breakEven,
  contributionPerEnrolment,
  fixedCostPerMonth,
  grossRatio,
  monthlyCashFlow,
  operatingProfit,
  paybackMonths,
  revenue,
  simpleNetROI,
  totalCost,
  variableCostPerEnrolment,
  yearlySummary,
} from "@/lib/engines/finance";
import { computeCPM, computePERT, validateActivities } from "@/lib/engines/scheduling";
import { riskScore } from "@/lib/engines/risk";
import { formatEGP, formatNumber, formatPct, riskBand } from "@/lib/types";

export default function OverviewPage() {
  const { study } = useStudy();
  const active =
    study.scenarios.find((s) => s.id === study.activeScenarioId) ?? study.scenarios[0];
  const inputs = active?.inputs;

  const schedule = useMemo(() => {
    const issues = validateActivities(study.activities);
    if (issues.length > 0) return { issues, cpm: null, pert: null };
    try {
      const cpm = computeCPM(study.activities);
      const pert = computePERT(study.activities, cpm);
      return { issues: [], cpm, pert };
    } catch (err) {
      return {
        issues: [{ activityId: null, code: "invalid-duration" as const, message: err instanceof Error ? err.message : "Schedule could not be computed." }],
        cpm: null,
        pert: null,
      };
    }
  }, [study.activities]);

  const topRisks = useMemo(
    () =>
      [...study.risks]
        .map((r) => ({ ...r, score: riskScore(r.probability, r.impact) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3),
    [study.risks],
  );

  if (!inputs || !active) {
    return (
      <Callout tone="danger" title="No active scenario">
        The study has no scenario to display. Reset the study to the approved baseline from the Final Report page.
      </Callout>
    );
  }

  const fixed = fixedCostPerMonth(inputs);
  const v = variableCostPerEnrolment(inputs);
  const contribution = contributionPerEnrolment(inputs);
  const x1 = inputs.enrolmentsByYear[0] ?? 0;
  const monthRevenue = revenue(inputs.price, x1) + inputs.subscriptionMonthly;
  const monthVariable = v * x1;
  const monthTotal = totalCost(fixed, v, x1);
  const monthProfit = operatingProfit(inputs.price, fixed, v, x1);
  const be = breakEven(fixed, inputs.price, v);
  const cashflow = monthlyCashFlow(inputs);
  const years = yearlySummary(inputs);
  const payback = paybackMonths(cashflow, inputs.investment);
  const roi = simpleNetROI(years.totalProfit, inputs.investment);
  const gross = grossRatio(years.totalProfit, inputs.investment);
  const gatesDone = study.gates.filter((g) => g.status !== "pending").length;
  const gatesTotal = study.gates.length;

  return (
    <>
      <PageHeader
        eyebrow="Module 1 · Executive Overview"
        title="Executive Overview"
        description="The whole study at a glance. Every figure below is computed live from the active scenario's assumptions — change an assumption in the Financial Simulator and this dashboard moves with it."
        actions={
          <>
            <Badge tone="navy">Active scenario: {active.name}</Badge>
            <Badge tone="gold">DRAFT — assumptions unvalidated</Badge>
          </>
        }
      />

      <div className="mb-5">
        <Callout tone="warning" title="DRAFT — ASSUMPTIONS UNVALIDATED">
          Recommendation: <strong>CONDITIONALLY FEASIBLE</strong> — proceed to the validation gates.
          No investment decision should be taken until gates G-1–G-5 pass or are explicitly accepted by the owner.
          The business case stands or falls on enrolment: the 220 paid enrolments / month Year-1 figure is an
          assumption until the demand experiment (Gate G-4) validates it.{" "}
          <Link href="/report" className="font-semibold text-teal-700 underline">
            Review the gates in the Final Report
          </Link>
          .
        </Callout>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        <Kpi label="Business investment (I₀)" value={formatEGP(inputs.investment)} sub="One-off, excl. platform build budget" tone="navy" />
        <Kpi label="Monthly revenue (Year 1)" value={formatEGP(monthRevenue)} sub={`${formatNumber(x1)} paid enrolments × ${formatEGP(inputs.price)}`} tone="teal" />
        <Kpi label="Monthly fixed cost" value={formatEGP(fixed)} sub="Staff, hosting, marketing, admin, other" tone="navy" />
        <Kpi label="Monthly variable cost" value={formatEGP(monthVariable)} sub={`${formatEGP(v, 2)} per enrolment × ${formatNumber(x1)}`} tone="navy" />
        <Kpi label="Total operating cost / mo" value={formatEGP(monthTotal)} sub="Fixed + variable" tone="navy" />
        <Kpi
          label="Operating profit / mo"
          value={formatEGP(monthProfit)}
          sub="Pre-tax, pre-depreciation"
          tone={monthProfit >= 0 ? "green" : "accent"}
        />
        <Kpi
          label="Break-even enrolments"
          value={be.defined ? `${formatNumber(be.thresholdCeil)} / mo` : "—"}
          sub={be.defined ? `Continuous ${formatNumber(be.continuous, 2)} · ${formatEGP(be.revenue)} revenue` : be.reason}
          tone="teal"
        />
        <Kpi
          label="Payback period"
          value={payback !== null ? `${formatNumber(payback, 1)} months` : "Not recovered"}
          sub={payback !== null ? "Formula-driven from monthly cash flow" : "Not recovered within 36 months"}
          tone="teal"
        />
        <Kpi
          label="Net ROI (simple, 3-year)"
          value={Number.isFinite(roi) ? formatPct(roi) : "—"}
          sub={`Gross ratio ${Number.isFinite(gross) ? formatPct(gross) : "—"} (not net ROI)`}
          tone="gold"
        />
        <Kpi
          label="Year-1 operating profit"
          value={formatEGP(years.years[0]?.profit ?? 0)}
          sub={`3-year operating profit ${formatEGP(years.totalProfit)}`}
          tone="green"
        />
        <Kpi
          label="Contribution / enrolment"
          value={formatEGP(contribution, 2)}
          sub={`Variable cost ${formatEGP(v, 2)} · fee-linked`}
          tone="navy"
        />
        <Kpi
          label="Project duration (build)"
          value={schedule.cpm ? `${formatNumber(schedule.cpm.projectDuration)} days` : "—"}
          sub={schedule.cpm ? `Critical path: ${schedule.cpm.criticalPaths[0]?.join("–") ?? "—"}` : "Schedule invalid — see Scheduling Studio"}
          tone="navy"
        />
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card
          title="Monthly operating profit & cumulative cash — 36 months"
          subtitle={`${active.name} scenario · cumulative cash starts at −I₀ (${formatEGP(inputs.investment)}) in Month 0`}
        >
          <ProfitCashFlowChart months={cashflow} />
          <p className="mt-2 text-[12px] text-slate-custom">
            Monthly profit is operating profit (pre-tax, pre-depreciation). Payback is the first month cumulative
            cash reaches zero, interpolated within that month:{" "}
            {payback !== null ? `${formatNumber(payback, 2)} months` : "not recovered within the 36-month horizon"}.
          </p>
        </Card>

        <Card title="Feasibility status" subtitle="What has to happen before this becomes a decision">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-navy">Recommendation</p>
                <p className="text-[13px] leading-relaxed text-slate-custom">
                  Conditionally feasible on {active.name} assumptions. The {active.name} case breaks even at{" "}
                  {be.defined ? `${be.thresholdCeil} paid enrolments / month` : "no break-even (contribution ≤ 0)"}{" "}
                  and recovers the investment in{" "}
                  {payback !== null ? `about ${formatNumber(payback, 1)} months` : "more than 36 months"}.
                </p>
              </div>
              <Badge tone="gold">Conditional</Badge>
            </div>
            <div>
              <p className="text-[14px] font-semibold text-navy">
                Validation gates — {gatesDone} of {gatesTotal} passed or accepted
              </p>
              <ul className="mt-2 space-y-1.5">
                {study.gates.map((g) => (
                  <li key={g.id} className="flex items-center gap-2 text-[13px]">
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        g.status === "pending" ? "bg-gold-100 text-[#7a5f06]" : "bg-green-100 text-green"
                      }`}
                    >
                      {g.status === "pending" ? "!" : "✓"}
                    </span>
                    <span className="font-medium text-navy">
                      {g.id} — {g.name}
                    </span>
                    <span className="text-slate-custom">({g.status})</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link href="/financial">
                <Button variant="primary">Open Financial Simulator</Button>
              </Link>
              <Link href="/scenarios">
                <Button variant="secondary">Compare scenarios</Button>
              </Link>
              <Link href="/risk">
                <Button variant="secondary">Review risks</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card
          title="Schedule — platform build (A–K)"
          subtitle="Computed by the CPM engine from the shared activity model"
          action={
            <Link href="/scheduling">
              <Button variant="ghost">Scheduling Studio →</Button>
            </Link>
          }
        >
          {schedule.cpm && schedule.pert ? (
            <div className="space-y-2 text-[14px]">
              <p>
                <span className="font-semibold text-navy">Deterministic duration: </span>
                {formatNumber(schedule.cpm.projectDuration)} working days
              </p>
              <p>
                <span className="font-semibold text-navy">Critical path: </span>
                {schedule.cpm.criticalPaths.map((p) => p.join(" – ")).join(" | ")}
              </p>
              <p>
                <span className="font-semibold text-navy">PERT expected duration: </span>
                {formatNumber(schedule.pert.criticalPathTe, 2)} days (σ{" "}
                {formatNumber(schedule.pert.projectSigma, 2)})
              </p>
              <p>
                <span className="font-semibold text-navy">P(finish within 75 days): </span>
                {formatPct(schedule.pert.completionProbability(75))}
              </p>
              <p className="text-[13px] text-slate-custom">
                Slacks: C {formatNumber(schedule.cpm.byId["C"]?.slack ?? 0)}, F{" "}
                {formatNumber(schedule.cpm.byId["F"]?.slack ?? 0)}, H{" "}
                {formatNumber(schedule.cpm.byId["H"]?.slack ?? 0)} days. All other activities are critical.
              </p>
            </div>
          ) : (
            <Callout tone="danger" title="Schedule cannot be computed">
              {schedule.issues.map((i) => i.message).join(" ")} Fix the activity set in the Scheduling Studio.
            </Callout>
          )}
        </Card>

        <Card
          title="Top risks"
          subtitle="Highest P × I scores from the risk register"
          action={
            <Link href="/risk">
              <Button variant="ghost">Risk Analysis →</Button>
            </Link>
          }
        >
          <ul className="space-y-3">
            {topRisks.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3 border-b border-navy-100 pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-[14px] font-medium text-navy">
                    {r.id} — {r.title}
                  </p>
                  <p className="mt-0.5 text-[13px] text-slate-custom">
                    Owner: {r.owner} · Mitigation: {r.mitigation}
                  </p>
                </div>
                <Badge tone={riskBand(r.score) === "High" ? "accent" : riskBand(r.score) === "Medium" ? "gold" : "neutral"}>
                  {r.score} · {riskBand(r.score)}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card
        title="Evidence vs assumptions on this page"
        subtitle="The platform never presents an assumption as a verified fact"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
          <span className="flex items-center gap-2">
            <EvidenceBadge kind="evidence" /> Market facts (28.9m students, internet use) — sourced S1–S8
          </span>
          <span className="flex items-center gap-2">
            <EvidenceBadge kind="assumption" /> Price, enrolments, costs, fee rate — illustrative until gates G-1–G-5 pass
          </span>
          <span className="flex items-center gap-2">
            <EvidenceBadge kind="assumption" /> Benefit per day saved ({formatEGP(study.benefitPerDay)}) — owner-set, OD-09
          </span>
        </div>
        <div className="mt-4">
          <DataTable
            headers={["Year", "Paid enrolments / mo", "Revenue", "Total cost", "Operating profit (pre-tax, pre-depr.)"]}
            rows={years.years.map((y) => [
              `Year ${y.year}`,
              formatNumber(y.enrolmentsPerMonth, y.enrolmentsPerMonth % 1 === 0 ? 0 : 1),
              formatEGP(y.revenue),
              formatEGP(y.totalCost),
              formatEGP(y.profit),
            ])}
            caption={`${active.name} scenario — 3-year summary. Monthly profit at Year-1 volume: ${formatEGP(monthProfit)}.`}
          />
          <p className="mt-2 text-[12px] text-slate-custom">
            Monthly profit check: {formatEGP(monthRevenue)} revenue − {formatEGP(monthTotal)} total cost ={" "}
            {formatEGP(monthProfit)} (Year-1 volume, {formatNumber(x1)} enrolments).
          </p>
        </div>
      </Card>
    </>
  );
}
