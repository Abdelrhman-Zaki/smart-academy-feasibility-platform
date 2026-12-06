"use client";
/**
 * Module 1 — Executive Overview (redesigned).
 * Reading order: verdict + gates first, then a structured financial
 * summary (a table, not a wall of KPI cards), the cash-flow chart,
 * schedule, top risks, and the 3-year summary. No KPI wall, no
 * repeated DRAFT (the shell already shows it). Every figure is derived
 * from the shared study state through the calculation engines.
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
  PageHeader,
} from "@/components/ui";
import { ProfitCashFlowChart } from "@/components/charts";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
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
import { riskBand } from "@/lib/types";

/** One row of the financial summary: label (start), value (end, tabular), note. */
function SummaryRow({ label, value, note, strong }: {
  label: string;
  value: string;
  note?: string;
  strong?: boolean;
}) {
  return (
    <tr className="border-b border-border last:border-0">
      <th scope="row" className={`py-2.5 pe-3 text-start text-body font-medium text-ink ${strong ? "font-semibold" : ""}`}>
        {label}
        {note && <span className="block text-caption font-normal text-muted">{note}</span>}
      </th>
      <td className={`tnum whitespace-nowrap py-2.5 text-end text-body text-ink ${strong ? "font-bold" : ""}`}>{value}</td>
    </tr>
  );
}

export default function OverviewPage() {
  const { study } = useStudy();
  const { t, formatNumber, formatCurrencyEGP, formatPercent } = useLocale();
  const b = t.business.overview;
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
    return <Callout tone="danger" title={b.noScenarioTitle}>{b.noScenarioBody}</Callout>;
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
  const names = t.business.scenarioNames;
  const scenarioDisplay =
    active.id === "conservative" ? names.conservative : active.id === "base" ? names.base : active.id === "optimistic" ? names.optimistic : active.name;
  const beText = be.defined
    ? `${formatNumber(be.thresholdCeil)} ${b.perMonth}`
    : b.recommendationBeNone;
  const paybackText = payback !== null
    ? `${formatNumber(payback, 1)} ${b.months}`
    : b.recommendationPaybackNone;
  const gateStatus = (status: string) =>
    status === "pending" ? b.gateStatusPending : status === "passed" ? b.gateStatusPassed : b.gateStatusAccepted;
  const riskBandLabel = (score: number) => {
    const band = riskBand(score);
    return band === "High" ? b.riskBandHigh : band === "Medium" ? b.riskBandMedium : b.riskBandLow;
  };

  return (
    <>
      <PageHeader
        eyebrow={b.eyebrow}
        title={b.title}
        description={b.description}
        actions={<Badge tone="navy">{b.activeScenario(scenarioDisplay)}</Badge>}
      />

      {/* 1 — Verdict + gates: the decision first, before any number. */}
      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title={b.verdictTitle}>
          <p className="text-body font-semibold text-ink">{b.verdictRecommendation}</p>
          <p className="mt-1.5 text-body leading-relaxed text-ink-soft">{b.verdictBody}</p>
          <p className="mt-3">
            <Link href="/report" className="text-body font-semibold text-primary underline">
              {b.verdictGatesLink}
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/financial">
              <Button variant="primary">{b.openFinancial}</Button>
            </Link>
            <Link href="/scenarios">
              <Button variant="secondary">{b.compareScenarios}</Button>
            </Link>
            <Link href="/risk">
              <Button variant="secondary">{b.reviewRisks}</Button>
            </Link>
          </div>
        </Card>

        <Card title={b.feasibilityTitle} subtitle={b.feasibilitySubtitle}>
          <p className="text-body font-semibold text-ink">{b.recommendationLabel}</p>
          <p className="mt-1 text-body leading-relaxed text-ink-soft">
            {b.recommendationBody(scenarioDisplay, beText, paybackText)}
          </p>
          <p className="mt-4 text-subsection font-semibold text-ink">
            {b.gatesTitle(gatesDone, gatesTotal)}
          </p>
          <ul className="mt-2 space-y-1.5">
            {study.gates.map((g) => (
              <li key={g.id} className="flex items-center gap-2 text-body">
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-caption font-bold ${
                    g.status === "pending" ? "bg-warning-bg text-warning" : "bg-success-bg text-success"
                  }`}
                  aria-hidden="true"
                >
                  {g.status === "pending" ? "!" : "✓"}
                </span>
                <span className="font-medium text-ink">
                  {g.id} — {g.name}
                </span>
                <span className="text-muted">({gateStatus(g.status)})</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* 2 — Financial summary as a structured table, not 12 KPI boxes. */}
      <div className="mb-5">
        <Card title={b.financialTitle} subtitle={b.financialSubtitle}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <tbody>
                <SummaryRow label={b.rowInvestment} value={formatCurrencyEGP(inputs.investment)} note={b.rowInvestmentNote} />
                <SummaryRow
                  label={b.rowMonthRevenue}
                  value={formatCurrencyEGP(monthRevenue)}
                  note={`${formatNumber(x1)} × ${formatCurrencyEGP(inputs.price)}`}
                />
                <SummaryRow label={b.rowMonthFixed} value={formatCurrencyEGP(fixed)} note={b.rowMonthFixedNote} />
                <SummaryRow
                  label={b.rowMonthVariable}
                  value={formatCurrencyEGP(monthVariable)}
                  note={`${formatCurrencyEGP(v, 2)} × ${formatNumber(x1)}`}
                />
                <SummaryRow label={b.rowMonthTotal} value={formatCurrencyEGP(monthTotal)} />
                <SummaryRow label={b.rowMonthProfit} value={formatCurrencyEGP(monthProfit)} note={b.rowMonthProfitNote} strong />
                <SummaryRow label={b.rowContribution} value={formatCurrencyEGP(contribution, 2)} />
                <SummaryRow
                  label={b.rowBreakEven}
                  value={be.defined ? `${formatNumber(be.thresholdCeil)} ${b.perMonth}` : "—"}
                  note={be.defined ? b.rowBreakEvenNote(formatNumber(be.continuous, 2), formatCurrencyEGP(be.revenue)) : b.rowBreakEvenNone}
                />
                <SummaryRow
                  label={b.rowPayback}
                  value={payback !== null ? `${formatNumber(payback, 1)} ${b.months}` : b.notRecovered}
                  note={payback !== null ? b.rowPaybackNote : b.rowPaybackNone}
                />
                <SummaryRow
                  label={b.rowRoiNet}
                  value={Number.isFinite(roi) ? formatPercent(roi) : "—"}
                  note={b.rowRoiGrossNote(Number.isFinite(gross) ? formatPercent(gross) : "—")}
                />
                <SummaryRow
                  label={b.rowY1Profit}
                  value={formatCurrencyEGP(years.years[0]?.profit ?? 0)}
                  note={b.rowY3ProfitNote(formatCurrencyEGP(years.totalProfit))}
                />
                <SummaryRow
                  label={b.rowDuration}
                  value={schedule.cpm ? `${formatNumber(schedule.cpm.projectDuration)} ${b.scheduleDays}` : "—"}
                  note={schedule.cpm ? b.rowDurationNote(schedule.cpm.criticalPaths[0]?.join("–") ?? "—") : b.rowDurationInvalid}
                />
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* 3 — Cash flow: dual-axis chart with payback marked. */}
      <div className="mb-5">
        <Card
          title={b.chartTitle}
          subtitle={b.chartSubtitle(scenarioDisplay, formatCurrencyEGP(inputs.investment))}
        >
          <ProfitCashFlowChart months={cashflow} payback={payback} />
          <p className="mt-2 text-caption text-muted">
            {b.chartNote(payback !== null ? `${formatNumber(payback, 2)} ${b.months}` : b.chartNoteNone)}
          </p>
          <p className="mt-1 text-caption text-muted">{b.chartSeparateNote}</p>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card
          title={b.scheduleTitle}
          subtitle={b.scheduleSubtitle}
          action={
            <Link href="/scheduling">
              <Button variant="ghost">{b.schedulingStudio}</Button>
            </Link>
          }
        >
          {schedule.cpm && schedule.pert ? (
            <dl className="space-y-2 text-body">
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-ink">{b.scheduleDuration}</dt>
                <dd>{formatNumber(schedule.cpm.projectDuration)} {b.scheduleDays}</dd>
              </div>
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-ink">{b.scheduleCritical}</dt>
                <dd>{schedule.cpm.criticalPaths.map((p) => p.join(" – ")).join(" | ")}</dd>
              </div>
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-ink">{b.schedulePert}</dt>
                <dd>
                  {formatNumber(schedule.pert.criticalPathTe, 2)} (σ{" "}
                  {formatNumber(schedule.pert.projectSigma, 2)})
                </dd>
              </div>
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-ink">{b.scheduleProb75}</dt>
                <dd>{formatPercent(schedule.pert.completionProbability(75))}</dd>
              </div>
              <p className="text-supporting text-muted">
                {b.scheduleSlacks} C {formatNumber(schedule.cpm.byId["C"]?.slack ?? 0)}, F{" "}
                {formatNumber(schedule.cpm.byId["F"]?.slack ?? 0)}, H{" "}
                {formatNumber(schedule.cpm.byId["H"]?.slack ?? 0)}
              </p>
            </dl>
          ) : (
            <Callout tone="danger" title={b.scheduleInvalidTitle}>
              {schedule.issues.map((i) => i.message).join(" ")} {b.scheduleInvalidBody}
            </Callout>
          )}
        </Card>

        <Card
          title={b.risksTitle}
          subtitle={b.risksSubtitle}
          action={
            <Link href="/risk">
              <Button variant="ghost">{b.riskAnalysis}</Button>
            </Link>
          }
        >
          <ul className="space-y-3">
            {topRisks.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-body font-medium text-ink">
                    {r.id} — {r.title}
                  </p>
                  <p className="mt-0.5 text-supporting leading-relaxed text-muted">
                    {b.riskOwner} {r.owner} · {b.riskMitigation} {r.mitigation}
                  </p>
                </div>
                <Badge tone={riskBand(r.score) === "High" ? "accent" : riskBand(r.score) === "Medium" ? "gold" : "neutral"}>
                  {r.score} · {riskBandLabel(r.score)}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title={b.evidenceTitle} subtitle={b.evidenceSubtitle}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body">
          <span className="flex items-center gap-2">
            <EvidenceBadge kind="evidence" /> {b.evidenceMarket}
          </span>
          <span className="flex items-center gap-2">
            <EvidenceBadge kind="assumption" /> {b.evidenceAssumptions}
          </span>
          <span className="flex items-center gap-2">
            <EvidenceBadge kind="assumption" /> {b.evidenceBenefit(formatCurrencyEGP(study.benefitPerDay))}
          </span>
        </div>
        <div className="mt-4">
          <DataTable
            headers={[b.yearHeader, b.enrolmentsHeader, b.revenueHeader, b.totalCostHeader, b.profitHeader]}
            rows={years.years.map((y) => [
              b.yearLabel(y.year),
              <span key="e" className="whitespace-nowrap">{formatNumber(y.enrolmentsPerMonth, y.enrolmentsPerMonth % 1 === 0 ? 0 : 1)}</span>,
              <span key="r" className="whitespace-nowrap">{formatCurrencyEGP(y.revenue)}</span>,
              <span key="c" className="whitespace-nowrap">{formatCurrencyEGP(y.totalCost)}</span>,
              <span key="p" className="whitespace-nowrap">{formatCurrencyEGP(y.profit)}</span>,
            ])}
            caption={b.yearsCaption(active.name, formatCurrencyEGP(monthProfit))}
          />
          <p className="mt-2 text-caption text-muted">
            {b.monthlyCheck(formatCurrencyEGP(monthRevenue), formatCurrencyEGP(monthTotal), formatCurrencyEGP(monthProfit), formatNumber(x1))}
          </p>
        </div>
      </Card>
    </>
  );
}
