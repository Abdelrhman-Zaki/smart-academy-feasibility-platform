"use client";
/**
 * Module 4 — Financial Feasibility & Simulator (redesigned).
 * The simulator as an instrument: assumption groups, then a structured
 * results table (named quantities with units — no wall of KPI cards,
 * no giant decorative numbers), worked calculations with their
 * formulas, the monthly model, investment separation, and sensitivity.
 * Edits are validated; only valid drafts reach the store, and invalid
 * edits keep showing the last valid assumptions with a badge.
 * Operating profit is pre-tax, pre-depreciation — never "net profit".
 */
import { useMemo, useState } from "react";
import {
  Badge,
  Callout,
  Card,
  DataTable,
  EvidenceBadge,
  Field,
  Formula,
  FormulaTrace,
  NumberInput,
  PageHeader,
  Select,
} from "@/components/ui";
import { SensitivityChart } from "@/components/charts";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import {
  breakEven,
  contributionMarginPct,
  contributionPerEnrolment,
  fixedCostPerMonth,
  grossRatio,
  marginalCost,
  monthlyCashFlow,
  operatingProfit,
  paybackMonths,
  paymentFeePerEnrolment,
  profitMargin,
  revenue,
  sensitivity,
  simpleNetROI,
  totalCost,
  unitCost,
  validateFinancialInputs,
  variableCostPerEnrolment,
  yearlySummary,
  type SensitivityVariable,
} from "@/lib/engines/finance";
import {
  INVESTMENT_BREAKDOWN,
  INVESTMENT_CONTINGENCY_PCT,
  INVESTMENT_SUBTOTAL,
  INVESTMENT_TOTAL,
  PLATFORM_BUDGET,
  PLATFORM_BUDGET_BREAKDOWN,
} from "@/lib/data/baseline";
import type { FinancialInputs } from "@/lib/types";

const MODEL_VOLUMES = [0, 50, 103, 150, 220, 330, 400];

/** Results row: label + note (start), value (end, tabular). */
function ResultRow({ label, value, note, strong }: {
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

export default function FinancialPage() {
  const { study, setStudy } = useStudy();
  const { t, formatNumber, formatCurrencyEGP, formatPercent } = useLocale();
  const f = t.business.financial;
  const active =
    study.scenarios.find((s) => s.id === study.activeScenarioId) ?? study.scenarios[0];
  const names = t.business.scenarioNames;
  const scenarioDisplay = active
    ? active.id === "conservative" ? names.conservative : active.id === "base" ? names.base : active.id === "optimistic" ? names.optimistic : active.name
    : "";
  const stored = active?.inputs;

  const [draft, setDraft] = useState<FinancialInputs | null>(stored ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [prevScenarioId, setPrevScenarioId] = useState(study.activeScenarioId);
  if (prevScenarioId !== study.activeScenarioId) {
    setPrevScenarioId(study.activeScenarioId);
    setDraft(stored ?? null);
    setErrors({});
  }

  const commitDraft = (next: FinancialInputs) => {
    setDraft(next);
    const found = validateFinancialInputs(next);
    const map: Record<string, string> = {};
    for (const e of found) map[e.field] = e.message;
    setErrors(map);
    if (found.length === 0 && active) {
      setStudy((prev) => ({
        ...prev,
        scenarios: prev.scenarios.map((sc) =>
          sc.id === active.id ? { ...sc, inputs: next } : sc,
        ),
      }));
    }
  };

  const inputs = stored;
  const hasErrors = Object.keys(errors).length > 0;

  const derived = useMemo(() => {
    if (!inputs) return null;
    const fixed = fixedCostPerMonth(inputs);
    const v = variableCostPerEnrolment(inputs);
    const fee = paymentFeePerEnrolment(inputs);
    const contribution = contributionPerEnrolment(inputs);
    const x1 = inputs.enrolmentsByYear[0] ?? 0;
    const be = breakEven(fixed, inputs.price, v);
    const years = yearlySummary(inputs);
    const cashflow = monthlyCashFlow(inputs);
    const payback = paybackMonths(cashflow, inputs.investment);
    const roi = simpleNetROI(years.totalProfit, inputs.investment);
    const gross = grossRatio(years.totalProfit, inputs.investment);
    return { fixed, v, fee, contribution, x1, be, years, payback, roi, gross };
  }, [inputs]);

  if (!draft || !inputs || !active || !derived) {
    return <Callout tone="danger" title={f.noScenarioTitle}>{f.noScenarioBody}</Callout>;
  }

  const update = (patch: Partial<FinancialInputs>) => commitDraft({ ...draft, ...patch });
  const updateYear = (index: 0 | 1 | 2, value: number) => {
    const next: [number, number, number] = [...draft.enrolmentsByYear];
    next[index] = value;
    commitDraft({ ...draft, enrolmentsByYear: next });
  };

  const { fixed, v, fee, contribution, x1, be, years, payback, roi, gross } = derived;
  const monthRevenue = revenue(inputs.price, x1) + inputs.subscriptionMonthly;
  const monthTotal = totalCost(fixed, v, x1);
  const monthProfit = operatingProfit(inputs.price, fixed, v, x1);
  const uc = unitCost(fixed, v, x1);
  const mc = marginalCost(inputs);
  const margin = profitMargin(monthProfit, monthRevenue);

  return (
    <>
      <PageHeader
        eyebrow={f.eyebrow}
        title={f.title}
        description={f.description}
        actions={
          <>
            <Badge tone="navy">{f.editingBadge(scenarioDisplay)}</Badge>
            {hasErrors ? (
              <Badge tone="accent">{f.invalidBadge}</Badge>
            ) : (
              <Badge tone="green">{f.validBadge}</Badge>
            )}
          </>
        }
      />

      {contribution <= 0 && (
        <div className="mb-5">
          <Callout tone="danger" title={f.noBreakEvenTitle}>
            {be.defined ? f.noBreakEvenUnexpected : be.reason}{" "}
            {f.noBreakEvenBody(formatCurrencyEGP(contribution, 2), formatCurrencyEGP(inputs.price), formatCurrencyEGP(v, 2))}
          </Callout>
        </div>
      )}

      <div className="mb-5 grid gap-5 lg:grid-cols-5">
        <Card title={f.priceVolumeTitle} className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={f.priceLabel} error={errors.price}>
              <NumberInput value={draft.price} onChange={(n) => update({ price: n })} min={0} ariaLabel={f.priceLabel} />
            </Field>
            <Field label={f.feeLabel} hint={f.feeHint(formatCurrencyEGP(fee, 2))} error={errors.paymentFeePct}>
              <NumberInput value={draft.paymentFeePct * 100} onChange={(n) => update({ paymentFeePct: n / 100 })} min={0} max={100} step={0.1} ariaLabel={f.feeLabel} />
            </Field>
            <Field label={f.instructorLabel} error={errors.instructorShare}>
              <NumberInput value={draft.instructorShare} onChange={(n) => update({ instructorShare: n })} min={0} ariaLabel={f.instructorLabel} />
            </Field>
            <Field label={f.supportLabel} error={errors.supportCost}>
              <NumberInput value={draft.supportCost} onChange={(n) => update({ supportCost: n })} min={0} ariaLabel={f.supportLabel} />
            </Field>
            <Field label={f.y1Label} error={errors["enrolmentsByYear.0"]}>
              <NumberInput value={draft.enrolmentsByYear[0] ?? 0} onChange={(n) => updateYear(0, n)} min={0} ariaLabel={f.y1Label} />
            </Field>
            <Field label={f.y2Label} error={errors["enrolmentsByYear.1"]}>
              <NumberInput value={draft.enrolmentsByYear[1] ?? 0} onChange={(n) => updateYear(1, n)} min={0} ariaLabel={f.y2Label} />
            </Field>
            <Field label={f.y3Label} error={errors["enrolmentsByYear.2"]}>
              <NumberInput value={draft.enrolmentsByYear[2] ?? 0} onChange={(n) => updateYear(2, n)} min={0} ariaLabel={f.y3Label} />
            </Field>
            <Field label={f.subscriptionLabel} hint={f.subscriptionHint} error={errors.subscriptionMonthly}>
              <NumberInput value={draft.subscriptionMonthly} onChange={(n) => update({ subscriptionMonthly: n })} min={0} ariaLabel={f.subscriptionLabel} />
            </Field>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Field label={f.patternLabel}>
              <Select
                value={draft.enrolmentMode}
                onChange={(val) => update({ enrolmentMode: val === "ramp" ? "ramp" : "yearly" })}
                options={[
                  { value: "yearly", label: f.patternYearly },
                  { value: "ramp", label: f.patternRamp },
                ]}
                ariaLabel={f.patternLabel}
              />
            </Field>
            {draft.enrolmentMode === "ramp" && (
              <>
                <Field label={f.rampStartLabel} error={errors.rampStart}>
                  <NumberInput value={draft.rampStart} onChange={(n) => update({ rampStart: n })} min={0} ariaLabel={f.rampStartLabel} />
                </Field>
                <Field label={f.rampGrowthLabel} error={errors.monthlyGrowthPct}>
                  <NumberInput value={draft.monthlyGrowthPct * 100} onChange={(n) => update({ monthlyGrowthPct: n / 100 })} step={0.1} ariaLabel={f.rampGrowthLabel} />
                </Field>
              </>
            )}
          </div>
        </Card>

        <Card title={f.fixedTitle} className="lg:col-span-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label={f.staffLabel} hint={f.staffHint} error={errors.fixedStaff}>
              <NumberInput value={draft.fixedStaff} onChange={(n) => update({ fixedStaff: n })} min={0} ariaLabel={f.staffLabel} />
            </Field>
            <Field label={f.hostingLabel} error={errors.hosting}>
              <NumberInput value={draft.hosting} onChange={(n) => update({ hosting: n })} min={0} ariaLabel={f.hostingLabel} />
            </Field>
            <Field label={f.marketingLabel} error={errors.marketing}>
              <NumberInput value={draft.marketing} onChange={(n) => update({ marketing: n })} min={0} ariaLabel={f.marketingLabel} />
            </Field>
            <Field label={f.adminLabel} error={errors.admin}>
              <NumberInput value={draft.admin} onChange={(n) => update({ admin: n })} min={0} ariaLabel={f.adminLabel} />
            </Field>
            <Field label={f.otherLabel} error={errors.otherFixed}>
              <NumberInput value={draft.otherFixed} onChange={(n) => update({ otherFixed: n })} min={0} ariaLabel={f.otherLabel} />
            </Field>
            <Field label={f.investmentLabel} hint={f.investmentHint} error={errors.investment}>
              <NumberInput value={draft.investment} onChange={(n) => update({ investment: n })} min={0} ariaLabel={f.investmentLabel} />
            </Field>
          </div>
          <div className="mt-4 rounded-md bg-primary-50 px-4 py-3 text-body">
            <p>
              <span className="font-semibold text-ink">{f.fixedFormulaLabel} </span>
              <Formula>
                {formatCurrencyEGP(inputs.fixedStaff)} + {formatCurrencyEGP(inputs.hosting)} + {formatCurrencyEGP(inputs.marketing)} +{" "}
                {formatCurrencyEGP(inputs.admin)} + {formatCurrencyEGP(inputs.otherFixed)} ={" "}
                <strong>{formatCurrencyEGP(fixed)} {f.perMonth}</strong>
              </Formula>
            </p>
            <p className="mt-1">
              <span className="font-semibold text-ink">{f.variableFormulaLabel} </span>
              <Formula>
                {formatCurrencyEGP(inputs.instructorShare)} + {formatCurrencyEGP(inputs.supportCost)} + {formatPercent(inputs.paymentFeePct, 1)} ×{" "}
                {formatCurrencyEGP(inputs.price)} = <strong>{formatCurrencyEGP(v, 2)} {f.variableFormulaSuffix}</strong>
              </Formula>{" "}
              <span className="text-caption text-muted">{f.variableFormulaNote}</span>
            </p>
          </div>
        </Card>
      </div>

      {/* Results — structured table, not a 12-KPI wall. */}
      <div className="mb-5">
        <Card title={f.outputsTitle} subtitle={f.outputsSubtitle}>
          <div className="grid gap-x-10 lg:grid-cols-2">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <tbody>
                  <ResultRow label={f.outRevenue} value={formatCurrencyEGP(monthRevenue)} note={f.outRevenueNote(formatNumber(x1), formatCurrencyEGP(inputs.price))} />
                  <ResultRow label={f.outTotalCost} value={formatCurrencyEGP(monthTotal)} note={f.outTotalCostNote(formatCurrencyEGP(fixed), formatCurrencyEGP(v * x1))} />
                  <ResultRow label={f.outProfit} value={formatCurrencyEGP(monthProfit)} note={f.outProfitNote} strong />
                  <ResultRow label={f.outUnitCost} value={uc !== null ? formatCurrencyEGP(uc, 2) : "—"} note={uc !== null ? f.outUnitCostNote : f.outUnitCostNone} />
                  <ResultRow label={f.outContribution} value={formatCurrencyEGP(contribution, 2)} note={f.outContributionNote(formatPercent(contributionMarginPct(inputs.price, v)))} />
                  <ResultRow label={f.outMarginal} value={formatCurrencyEGP(mc, 2)} note={f.outMarginalNote} />
                </tbody>
              </table>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <tbody>
                  <ResultRow label={f.outBreakEven} value={be.defined ? `${formatNumber(be.thresholdCeil)} ${f.perMonth}` : "—"} note={be.defined ? f.outBreakEvenNote(formatNumber(be.continuous, 2), formatCurrencyEGP(be.revenue)) : f.outBreakEvenNone} />
                  <ResultRow label={f.outMargin} value={formatPercent(margin)} note={f.outMarginNote} />
                  <ResultRow label={f.outPayback} value={payback !== null ? `${formatNumber(payback, 2)} ${f.monthsUnit}` : "—"} note={payback !== null ? f.outPaybackNote : f.outPaybackNone} />
                  <ResultRow label={f.outRoiNet} value={Number.isFinite(roi) ? formatPercent(roi) : "—"} note={f.outRoiNetNote} />
                  <ResultRow label={f.outRoiGross} value={Number.isFinite(gross) ? formatPercent(gross) : "—"} note={f.outRoiGrossNote} />
                  <ResultRow label={f.outY3Profit} value={formatCurrencyEGP(years.totalProfit)} note={f.outY3ProfitNote(formatCurrencyEGP(years.years[0]?.profit ?? 0))} />
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title={f.workedTitle} subtitle={f.workedSubtitle} className="min-w-0">
          <FormulaTrace
            label={f.traceVariableLabel}
            formula="v = instructor share + support cost + fee% × price"
            substitution={`v = ${formatCurrencyEGP(inputs.instructorShare)} + ${formatCurrencyEGP(inputs.supportCost)} + ${formatPercent(inputs.paymentFeePct, 1)} × ${formatCurrencyEGP(inputs.price)}`}
            result={formatCurrencyEGP(v, 2)}
          />
          <FormulaTrace
            label={f.traceContributionLabel}
            formula="price − v"
            substitution={`${formatCurrencyEGP(inputs.price)} − ${formatCurrencyEGP(v, 2)}`}
            result={formatCurrencyEGP(contribution, 2)}
          />
          <FormulaTrace
            label={f.traceTotalLabel}
            formula="C(x) = F + v·x"
            substitution={`C(${formatNumber(x1)}) = ${formatCurrencyEGP(fixed)} + ${formatCurrencyEGP(v, 2)} × ${formatNumber(x1)}`}
            result={formatCurrencyEGP(monthTotal)}
          />
          <FormulaTrace
            label={f.traceRevenueLabel}
            formula="R(x) = price × x (+ subscription)"
            substitution={`R(${formatNumber(x1)}) = ${formatCurrencyEGP(inputs.price)} × ${formatNumber(x1)}${inputs.subscriptionMonthly > 0 ? ` + ${formatCurrencyEGP(inputs.subscriptionMonthly)}` : ""}`}
            result={formatCurrencyEGP(monthRevenue)}
          />
          <FormulaTrace
            label={f.traceProfitLabel}
            formula="R(x) − C(x)"
            substitution={`${formatCurrencyEGP(monthRevenue)} − ${formatCurrencyEGP(monthTotal)}`}
            result={formatCurrencyEGP(monthProfit)}
          />
          <FormulaTrace
            label={f.traceUnitLabel}
            formula="UC = C(x) / x"
            substitution={x1 === 0 ? f.traceUnitZero : `UC = ${formatCurrencyEGP(monthTotal)} ÷ ${formatNumber(x1)}`}
            result={uc !== null ? formatCurrencyEGP(uc, 2) : "—"}
          />
          {be.defined ? (
            <FormulaTrace
              label={f.traceBreakEvenLabel}
              formula="BEP = F / (price − v)"
              substitution={`BEP = ${formatCurrencyEGP(fixed)} ÷ ${formatCurrencyEGP(contribution, 2)}`}
              result={f.traceBreakEvenResult(formatNumber(be.continuous, 2))}
              note={f.traceBreakEvenNote(formatNumber(be.thresholdCeil), formatCurrencyEGP(be.revenue))}
            />
          ) : (
            <FormulaTrace
              label={f.traceBreakEvenLabel}
              formula="BEP = F / (price − v)"
              substitution={f.traceBreakEvenUndefinedSub(formatCurrencyEGP(contribution, 2))}
              result={f.traceBreakEvenUndefined}
            />
          )}
          <FormulaTrace
            label={f.tracePaybackLabel}
            formula="first month cumulative cash (from −I₀) reaches zero, interpolated"
            substitution={f.tracePaybackSub(formatCurrencyEGP(inputs.investment), formatCurrencyEGP(monthProfit))}
            result={payback !== null ? f.tracePaybackResult(formatNumber(payback, 2)) : f.tracePaybackNone}
          />
          <FormulaTrace
            label={f.traceRoiLabel}
            formula="(3-yr profit − I₀) / I₀"
            substitution={`(${formatCurrencyEGP(years.totalProfit)} − ${formatCurrencyEGP(inputs.investment)}) ÷ ${formatCurrencyEGP(inputs.investment)}`}
            result={Number.isFinite(roi) ? formatPercent(roi) : "—"}
            note={f.traceRoiNote(Number.isFinite(gross) ? formatPercent(gross) : "—")}
          />
        </Card>

        <Card title={f.monthlyTitle} subtitle={f.monthlySubtitle} className="min-w-0">
          <DataTable
            headers={[f.enrolmentsHeader, f.totalCostHeader, f.unitCostHeader, f.revenueHeader, f.profitHeader]}
            rows={MODEL_VOLUMES.map((x) => {
              const c = totalCost(fixed, v, x);
              const u = unitCost(fixed, v, x);
              const r = revenue(inputs.price, x);
              const p = operatingProfit(inputs.price, fixed, v, x);
              return [
                <span key="x" className="whitespace-nowrap">{formatNumber(x)}</span>,
                <span key="c" className="whitespace-nowrap">{formatCurrencyEGP(c)}</span>,
                u !== null ? <span key="u" className="whitespace-nowrap">{formatCurrencyEGP(u, 2)}</span> : "—",
                <span key="r" className="whitespace-nowrap">{formatCurrencyEGP(r)}</span>,
                <span key="p" className="whitespace-nowrap">{formatCurrencyEGP(p)}</span>,
              ];
            })}
            caption={f.monthlyCaption}
          />
          <p className="mt-3 text-supporting leading-relaxed text-muted">
            {f.monthlyMarginalNote(formatCurrencyEGP(mc, 2))}
          </p>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title={f.investmentATitle} subtitle={f.investmentASubtitle}>
          <p className="mb-3 text-body font-semibold text-ink">{f.investmentAHeading}</p>
          <DataTable
            headers={[f.investmentItemHeader, f.investmentAmountHeader]}
            rows={[
              ...INVESTMENT_BREAKDOWN.map((item, i) => [f.investmentItems[i] ?? item.label, <span key={item.label} className="whitespace-nowrap">{formatCurrencyEGP(item.amount)}</span>]),
              [f.investmentSubtotal, <span key="sub" className="whitespace-nowrap">{formatCurrencyEGP(INVESTMENT_SUBTOTAL)}</span>],
              [f.investmentContingency(formatPercent(INVESTMENT_CONTINGENCY_PCT, 0)), <span key="con" className="whitespace-nowrap">{formatCurrencyEGP(INVESTMENT_SUBTOTAL * INVESTMENT_CONTINGENCY_PCT)}</span>],
              [f.investmentTotalLabel, <span key="tot" className="whitespace-nowrap">{formatCurrencyEGP(INVESTMENT_TOTAL)}</span>],
            ]}
          />
          <p className="mt-3 text-supporting leading-relaxed text-muted">
            {f.currentInvestment(formatCurrencyEGP(inputs.investment))}
            {inputs.investment !== INVESTMENT_TOTAL
              ? f.investmentDiffers(formatCurrencyEGP(INVESTMENT_TOTAL))
              : f.investmentMatches}{" "}
            {f.investmentLmsNote} <EvidenceBadge kind="assumption" />
          </p>
        </Card>

        <Card title={f.investmentBTitle} subtitle={f.investmentBSubtitle}>
          <DataTable
            headers={[f.investmentPlatformHeader, f.investmentAmountHeader]}
            rows={[
              ...PLATFORM_BUDGET_BREAKDOWN.map((item, i) => [f.platformItems[i] ?? item.label, <span key={item.label} className="whitespace-nowrap">{formatCurrencyEGP(item.amount)}</span>]),
              [f.platformTotal, <span key="tot" className="whitespace-nowrap">{formatCurrencyEGP(PLATFORM_BUDGET)}</span>],
            ]}
          />
          <div className="mt-3">
            <Callout tone="warning" title={f.platformWarningTitle}>
              {f.platformWarningBody}
            </Callout>
          </div>
        </Card>
      </div>

      <Card title={f.sensitivityTitle} subtitle={f.sensitivitySubtitle}>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="min-w-0">
            <DataTable
              headers={[f.sensitivityVariable, f.sensitivityDown, f.sensitivityBaseline, f.sensitivityUp]}
              rows={f.sensitivityVars.map(({ key, label }) => {
                const k = key as SensitivityVariable;
                const down = sensitivity(inputs, k, -0.1);
                const up = sensitivity(inputs, k, 0.1);
                const base = years.years[0]?.profit ?? 0;
                const cell = (np: number, d: number) => (
                  <span key={`${np}`} className="block">
                    <span className="block whitespace-nowrap">{formatCurrencyEGP(np)}</span>
                    <span className="block whitespace-nowrap text-caption text-muted">
                      ({d >= 0 ? "+" : ""}{formatCurrencyEGP(d)})
                    </span>
                  </span>
                );
                return [
                  label,
                  cell(down.newYear1Profit, down.deltaProfit),
                  <span key="base" className="whitespace-nowrap">{formatCurrencyEGP(base)}</span>,
                  cell(up.newYear1Profit, up.deltaProfit),
                ];
              })}
              caption={f.sensitivityCaption(
                formatCurrencyEGP(sensitivity(inputs, "price", 0.1).deltaProfit),
                formatCurrencyEGP(sensitivity(inputs, "volume", 0.1).deltaProfit),
                formatCurrencyEGP(sensitivity(inputs, "fixed", 0.1).deltaProfit),
                formatCurrencyEGP(sensitivity(inputs, "variable", 0.1).deltaProfit),
                formatCurrencyEGP(sensitivity(inputs, "fee", 0.1).deltaProfit),
              )}
            />
          </div>
          <div className="min-w-0">
            <p className="mb-2 text-supporting font-semibold text-ink">{f.sensitivityChartTitle}</p>
            <SensitivityChart
              items={f.sensitivityVars.map(({ key, label }) => ({
                label: t.business.charts.sensitivityLabel(label),
                delta: sensitivity(inputs, key as SensitivityVariable, 0.1).deltaProfit,
              }))}
            />
          </div>
        </div>
      </Card>
    </>
  );
}
