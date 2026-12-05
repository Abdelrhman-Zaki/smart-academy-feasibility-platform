"use client";
/**
 * Module 4 — Financial Feasibility & Simulator (core engine).
 * Editable inputs for the ACTIVE scenario. Edits are validated with
 * `validateFinancialInputs`; invalid edits show inline errors and the
 * outputs keep showing the last valid assumptions (badged "stale").
 * Every important output shows its formula, substituted values and result.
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
  FormulaTrace,
  Kpi,
  NumberInput,
  PageHeader,
  Select,
} from "@/components/ui";
import { SensitivityChart } from "@/components/charts";
import { useStudy } from "@/lib/store";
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
import { formatEGP, formatNumber, formatPct } from "@/lib/types";

const MODEL_VOLUMES = [0, 50, 103, 150, 220, 330, 400];
const SENSITIVITY_VARS: { key: SensitivityVariable; label: string }[] = [
  { key: "price", label: "Price" },
  { key: "volume", label: "Enrolment volume" },
  { key: "fixed", label: "Fixed cost" },
  { key: "variable", label: "Variable cost" },
  { key: "fee", label: "Payment fee rate" },
];

export default function FinancialPage() {
  const { study, setStudy } = useStudy();
  const active =
    study.scenarios.find((s) => s.id === study.activeScenarioId) ?? study.scenarios[0];
  const stored = active?.inputs;

  // Draft inputs: validated locally; only valid drafts reach the store.
  const [draft, setDraft] = useState<FinancialInputs | null>(stored ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset the draft when the active scenario changes. This is React's
  // "adjusting state during render" pattern: the draft is derived from
  // the active scenario, so it is reset here rather than in an effect.
  const [prevScenarioId, setPrevScenarioId] = useState(study.activeScenarioId);
  if (prevScenarioId !== study.activeScenarioId) {
    setPrevScenarioId(study.activeScenarioId);
    setDraft(stored ?? null);
    setErrors({});
  }

  // Validate a draft and push it to the shared store only when valid.
  // This runs in the field change handler (an event handler), not in an
  // effect, so an invalid draft never overwrites the last valid inputs.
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

  const inputs = stored; // last valid assumptions — the only ones displayed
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
    return (
      <Callout tone="danger" title="No active scenario">
        The study has no scenario to display.
      </Callout>
    );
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
        eyebrow="Module 4 · Financial Feasibility & Simulator"
        title="Financial Feasibility & Simulator"
        description="Edit any assumption for the active scenario and every output recomputes. The payment fee is price-linked: change the price and the variable cost follows it. All profit figures are operating profit — pre-tax, pre-depreciation."
        actions={
          <>
            <Badge tone="navy">Editing: {active.name}</Badge>
            {hasErrors ? (
              <Badge tone="accent">Invalid edits — showing last valid assumptions</Badge>
            ) : (
              <Badge tone="green">Assumptions valid</Badge>
            )}
          </>
        }
      />

      {contribution <= 0 && (
        <div className="mb-5">
          <Callout tone="danger" title="No break-even exists at these assumptions">
            {be.defined
              ? "Unexpected state — break-even was computed despite non-positive contribution."
              : be.reason}{" "}
            Contribution per enrolment is {formatEGP(contribution, 2)} (price {formatEGP(inputs.price)} −
            variable cost {formatEGP(v, 2)}). Raise the price above the variable cost to restore a break-even.
          </Callout>
        </div>
      )}

      <div className="mb-5 grid gap-5 lg:grid-cols-5">
        <Card title="Assumptions — price & volume" className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Course price (EGP / enrolment)" error={errors.price}>
              <NumberInput value={draft.price} onChange={(n) => update({ price: n })} min={0} ariaLabel="Course price" />
            </Field>
            <Field label="Payment fee (% of price)" hint={`= ${formatEGP(fee, 2)} per enrolment at this price`} error={errors.paymentFeePct}>
              <NumberInput value={draft.paymentFeePct * 100} onChange={(n) => update({ paymentFeePct: n / 100 })} min={0} max={100} step={0.1} ariaLabel="Payment fee percent" />
            </Field>
            <Field label="Instructor share (EGP / enrolment)" error={errors.instructorShare}>
              <NumberInput value={draft.instructorShare} onChange={(n) => update({ instructorShare: n })} min={0} ariaLabel="Instructor share per enrolment" />
            </Field>
            <Field label="Support & materials (EGP / enrolment)" error={errors.supportCost}>
              <NumberInput value={draft.supportCost} onChange={(n) => update({ supportCost: n })} min={0} ariaLabel="Support and material cost per enrolment" />
            </Field>
            <Field label="Year-1 enrolments / mo" error={errors["enrolmentsByYear.0"]}>
              <NumberInput value={draft.enrolmentsByYear[0] ?? 0} onChange={(n) => updateYear(0, n)} min={0} ariaLabel="Year 1 paid enrolments per month" />
            </Field>
            <Field label="Year-2 enrolments / mo" error={errors["enrolmentsByYear.1"]}>
              <NumberInput value={draft.enrolmentsByYear[1] ?? 0} onChange={(n) => updateYear(1, n)} min={0} ariaLabel="Year 2 paid enrolments per month" />
            </Field>
            <Field label="Year-3 enrolments / mo" error={errors["enrolmentsByYear.2"]}>
              <NumberInput value={draft.enrolmentsByYear[2] ?? 0} onChange={(n) => updateYear(2, n)} min={0} ariaLabel="Year 3 paid enrolments per month" />
            </Field>
            <Field label="Optional subscription revenue (EGP / mo)" hint="Excluded from Base revenue until take-up is evidenced" error={errors.subscriptionMonthly}>
              <NumberInput value={draft.subscriptionMonthly} onChange={(n) => update({ subscriptionMonthly: n })} min={0} ariaLabel="Optional subscription revenue per month" />
            </Field>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Field label="Enrolment pattern">
              <Select
                value={draft.enrolmentMode}
                onChange={(val) => update({ enrolmentMode: val === "ramp" ? "ramp" : "yearly" })}
                options={[
                  { value: "yearly", label: "Yearly averages" },
                  { value: "ramp", label: "Monthly growth ramp" },
                ]}
                ariaLabel="Enrolment pattern"
              />
            </Field>
            {draft.enrolmentMode === "ramp" && (
              <>
                <Field label="Ramp start (month-1 enrolments)" error={errors.rampStart}>
                  <NumberInput value={draft.rampStart} onChange={(n) => update({ rampStart: n })} min={0} ariaLabel="Ramp start enrolments" />
                </Field>
                <Field label="Monthly growth (%)" error={errors.monthlyGrowthPct}>
                  <NumberInput value={draft.monthlyGrowthPct * 100} onChange={(n) => update({ monthlyGrowthPct: n / 100 })} step={0.1} ariaLabel="Monthly growth percent" />
                </Field>
              </>
            )}
          </div>
        </Card>

        <Card title="Assumptions — fixed costs & investment" className="lg:col-span-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Fixed staff salaries (EGP / mo)" hint="Linked to the Technical personnel table" error={errors.fixedStaff}>
              <NumberInput value={draft.fixedStaff} onChange={(n) => update({ fixedStaff: n })} min={0} ariaLabel="Fixed staff salaries per month" />
            </Field>
            <Field label="Hosting + LMS licences (EGP / mo)" error={errors.hosting}>
              <NumberInput value={draft.hosting} onChange={(n) => update({ hosting: n })} min={0} ariaLabel="Hosting cost per month" />
            </Field>
            <Field label="Marketing (EGP / mo)" error={errors.marketing}>
              <NumberInput value={draft.marketing} onChange={(n) => update({ marketing: n })} min={0} ariaLabel="Marketing cost per month" />
            </Field>
            <Field label="Administrative (EGP / mo)" error={errors.admin}>
              <NumberInput value={draft.admin} onChange={(n) => update({ admin: n })} min={0} ariaLabel="Administrative cost per month" />
            </Field>
            <Field label="Other fixed (EGP / mo)" error={errors.otherFixed}>
              <NumberInput value={draft.otherFixed} onChange={(n) => update({ otherFixed: n })} min={0} ariaLabel="Other fixed cost per month" />
            </Field>
            <Field label="Initial business investment I₀ (EGP)" hint="Platform build budget is separate — see below" error={errors.investment}>
              <NumberInput value={draft.investment} onChange={(n) => update({ investment: n })} min={0} ariaLabel="Initial business investment" />
            </Field>
          </div>
          <div className="mt-4 rounded-md bg-navy-50 px-4 py-3 text-[14px]">
            <p>
              <span className="font-semibold text-navy">Fixed cost F = </span>
              {formatEGP(inputs.fixedStaff)} + {formatEGP(inputs.hosting)} + {formatEGP(inputs.marketing)} +{" "}
              {formatEGP(inputs.admin)} + {formatEGP(inputs.otherFixed)} ={" "}
              <strong>{formatEGP(fixed)} / month</strong>
            </p>
            <p className="mt-1">
              <span className="font-semibold text-navy">Variable cost v = </span>
              {formatEGP(inputs.instructorShare)} + {formatEGP(inputs.supportCost)} + {formatPct(inputs.paymentFeePct, 1)} ×{" "}
              {formatEGP(inputs.price)} = <strong>{formatEGP(v, 2)} / enrolment</strong> (fee-linked — it moves
              with the price)
            </p>
          </div>
        </Card>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        <Kpi label="Monthly revenue (Year 1)" value={formatEGP(monthRevenue)} sub={`${formatNumber(x1)} enrolments × ${formatEGP(inputs.price)}`} tone="teal" />
        <Kpi label="Total cost / mo (Year 1)" value={formatEGP(monthTotal)} sub={`Fixed ${formatEGP(fixed)} + variable ${formatEGP(v * x1)}`} tone="navy" />
        <Kpi label="Operating profit / mo" value={formatEGP(monthProfit)} sub="Pre-tax, pre-depreciation" tone={monthProfit >= 0 ? "green" : "accent"} />
        <Kpi label="Unit cost (Year 1)" value={uc !== null ? formatEGP(uc, 2) : "—"} sub={uc !== null ? "Total cost ÷ enrolments" : "No units — never Infinity"} tone="navy" />
        <Kpi label="Contribution / enrolment" value={formatEGP(contribution, 2)} sub={`Margin ${formatPct(contributionMarginPct(inputs.price, v))} of price`} tone="navy" />
        <Kpi label="Marginal cost" value={formatEGP(mc, 2)} sub="Constant in the linear model (= v)" tone="navy" />
        <Kpi label="Break-even" value={be.defined ? `${formatNumber(be.thresholdCeil)} / mo` : "—"} sub={be.defined ? `Continuous ${formatNumber(be.continuous, 2)} · revenue ${formatEGP(be.revenue)}` : "Undefined — contribution ≤ 0"} tone="teal" />
        <Kpi label="Profit margin (Year 1)" value={formatPct(margin)} sub="Operating profit ÷ revenue" tone="navy" />
        <Kpi label="Payback" value={payback !== null ? `${formatNumber(payback, 2)} months` : "Not recovered"} sub={payback !== null ? "First month cumulative cash ≥ 0" : "Not recovered within 36 months"} tone="teal" />
        <Kpi label="Net ROI (simple, 3-year)" value={Number.isFinite(roi) ? formatPct(roi) : "—"} sub="3-yr profit − I₀, ÷ I₀" tone="gold" />
        <Kpi label="Gross ratio (3-year)" value={Number.isFinite(gross) ? formatPct(gross) : "—"} sub="3-yr profit ÷ I₀ — NOT net ROI" tone="gold" />
        <Kpi label="3-year operating profit" value={formatEGP(years.totalProfit)} sub={`Year-1 profit ${formatEGP(years.years[0]?.profit ?? 0)}`} tone="green" />
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title="Worked calculations — Year-1 month" subtitle="Formula, substituted values, result">
          <FormulaTrace
            formula="Variable cost per enrolment: v = instructor share + support cost + fee% × price"
            substitution={`v = ${formatEGP(inputs.instructorShare)} + ${formatEGP(inputs.supportCost)} + ${formatPct(inputs.paymentFeePct, 1)} × ${formatEGP(inputs.price)}`}
            result={`${formatEGP(v, 2)} per enrolment`}
          />
          <FormulaTrace
            formula="Contribution per enrolment: price − v"
            substitution={`Contribution = ${formatEGP(inputs.price)} − ${formatEGP(v, 2)}`}
            result={formatEGP(contribution, 2)}
          />
          <FormulaTrace
            formula="Total cost: C(x) = F + v·x"
            substitution={`C(${formatNumber(x1)}) = ${formatEGP(fixed)} + ${formatEGP(v, 2)} × ${formatNumber(x1)}`}
            result={formatEGP(monthTotal)}
          />
          <FormulaTrace
            formula="Revenue: R(x) = price × x (+ subscription)"
            substitution={`R(${formatNumber(x1)}) = ${formatEGP(inputs.price)} × ${formatNumber(x1)}${inputs.subscriptionMonthly > 0 ? ` + ${formatEGP(inputs.subscriptionMonthly)} subscription` : ""}`}
            result={formatEGP(monthRevenue)}
          />
          <FormulaTrace
            formula="Operating profit (pre-tax, pre-depreciation): R(x) − C(x)"
            substitution={`${formatEGP(monthRevenue)} − ${formatEGP(monthTotal)}`}
            result={formatEGP(monthProfit)}
          />
          <FormulaTrace
            formula="Unit cost: UC = C(x) / x"
            substitution={x1 === 0 ? "x = 0 — unit cost is undefined, shown as “—”, never Infinity" : `UC = ${formatEGP(monthTotal)} ÷ ${formatNumber(x1)}`}
            result={uc !== null ? formatEGP(uc, 2) : "—"}
          />
          {be.defined ? (
            <FormulaTrace
              formula="Break-even: BEP = F / (price − v)"
              substitution={`BEP = ${formatEGP(fixed)} ÷ ${formatEGP(contribution, 2)}`}
              result={`${formatNumber(be.continuous, 2)} enrolments (continuous) → ${formatNumber(be.thresholdCeil)} operational threshold · ${formatEGP(be.revenue)} revenue`}
            />
          ) : (
            <FormulaTrace
              formula="Break-even: BEP = F / (price − v)"
              substitution={`Contribution is ${formatEGP(contribution, 2)} — division would give a meaningless result`}
              result="Undefined — see warning above"
            />
          )}
          <FormulaTrace
            formula="Payback: first month cumulative cash (from −I₀) reaches zero, interpolated"
            substitution={`I₀ = ${formatEGP(inputs.investment)} · Year-1 monthly profit ${formatEGP(monthProfit)}`}
            result={payback !== null ? `${formatNumber(payback, 2)} months` : "Not recovered within 36 months"}
          />
          <FormulaTrace
            formula="Net ROI (simple, 3-year): (3-yr profit − I₀) / I₀"
            substitution={`(${formatEGP(years.totalProfit)} − ${formatEGP(inputs.investment)}) ÷ ${formatEGP(inputs.investment)}`}
            result={Number.isFinite(roi) ? formatPct(roi) : "—"}
            note={`Gross ratio (3-yr profit ÷ I₀) is ${Number.isFinite(gross) ? formatPct(gross) : "—"} — a different number, never quoted as net ROI.`}
          />
        </Card>

        <Card title="Monthly model — cost, unit cost & profit by volume" subtitle="The same C(x), UC and profit formulas, evaluated at several volumes">
          <DataTable
            headers={["Enrolments / mo (x)", "Total cost C(x)", "Unit cost", "Revenue R(x)", "Operating profit"]}
            rows={MODEL_VOLUMES.map((x) => {
              const c = totalCost(fixed, v, x);
              const u = unitCost(fixed, v, x);
              const r = revenue(inputs.price, x);
              const p = operatingProfit(inputs.price, fixed, v, x);
              return [
                formatNumber(x),
                formatEGP(c),
                u !== null ? formatEGP(u, 2) : "—",
                formatEGP(r),
                formatEGP(p),
              ];
            })}
            caption="Unit cost at x = 0 is shown as “—”, never Infinity or a division error. At the break-even threshold the profit crosses zero."
          />
          <p className="mt-3 text-[13px] leading-relaxed text-slate-custom">
            Marginal cost is constant in this linear model: MC = v = {formatEGP(mc, 2)} at every volume. For the
            nonlinear cost analysis (where marginal cost varies), see the Nonlinear Cost Analysis module.
          </p>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title="Investment separation" subtitle="Two distinct financial scopes — never mixed">
          <p className="mb-3 text-[14px] font-semibold text-navy">A. Smart Academy educational business — one-off investment I₀</p>
          <DataTable
            headers={["Investment item", "Amount"]}
            rows={[
              ...INVESTMENT_BREAKDOWN.map((item) => [item.label, formatEGP(item.amount)]),
              ["Subtotal", formatEGP(INVESTMENT_SUBTOTAL)],
              [`Contingency — true ${formatPct(INVESTMENT_CONTINGENCY_PCT, 0)} of subtotal`, formatEGP(INVESTMENT_SUBTOTAL * INVESTMENT_CONTINGENCY_PCT)],
              ["Total business initial investment I₀ (approved baseline)", formatEGP(INVESTMENT_TOTAL)],
            ]}
          />
          <p className="mt-3 text-[13px] leading-relaxed text-slate-custom">
            Current I₀ input in this scenario: <strong>{formatEGP(inputs.investment)}</strong>
            {inputs.investment !== INVESTMENT_TOTAL
              ? ` — differs from the approved baseline total (${formatEGP(INVESTMENT_TOTAL)}). ROI and payback above use the current input.`
              : " — matches the approved baseline."}{" "}
            The business launches on an existing hosted LMS (subscription inside fixed cost); no LMS capex is
            included. <EvidenceBadge kind="assumption" />
          </p>
        </Card>

        <Card title="B. Feasibility Study Platform development budget" subtitle="SEPARATE — excluded from every business ROI and payback figure">
          <DataTable
            headers={["Platform budget item", "Amount"]}
            rows={[
              ...PLATFORM_BUDGET_BREAKDOWN.map((item) => [item.label, formatEGP(item.amount)]),
              ["Platform budget total", formatEGP(PLATFORM_BUDGET)],
            ]}
          />
          <div className="mt-3">
            <Callout tone="warning" title="Never include the platform build in the business investment">
              The EGP 420,000 cost of building this analytical website is a separate budget. Including it in the
              education business investment would overstate I₀, understate ROI and lengthen payback. If a custom
              LMS were ever required, it would be a separate capex line — not silently folded into either budget
              (OD-10).
            </Callout>
          </div>
        </Card>
      </div>

      <Card title="Sensitivity analysis — Year-1 operating profit" subtitle="One variable at a time; every other input held at baseline. Price changes re-derive the fee-linked variable cost.">
        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <DataTable
              headers={["Variable", "−10%", "Baseline", "+10%"]}
              rows={SENSITIVITY_VARS.map(({ key, label }) => {
                const down = sensitivity(inputs, key, -0.1);
                const up = sensitivity(inputs, key, 0.1);
                const base = years.years[0]?.profit ?? 0;
                return [
                  label,
                  `${formatEGP(down.newYear1Profit)} (${down.deltaProfit >= 0 ? "+" : ""}${formatEGP(down.deltaProfit)})`,
                  formatEGP(base),
                  `${formatEGP(up.newYear1Profit)} (${up.deltaProfit >= 0 ? "+" : ""}${formatEGP(up.deltaProfit)})`,
                ];
              })}
              caption={`Price is the most sensitive input at these assumptions: +10% price moves Year-1 profit by ${formatEGP(sensitivity(inputs, "price", 0.1).deltaProfit)}; volume +10% by ${formatEGP(sensitivity(inputs, "volume", 0.1).deltaProfit)}; fixed cost +10% by ${formatEGP(sensitivity(inputs, "fixed", 0.1).deltaProfit)}; variable cost +10% by ${formatEGP(sensitivity(inputs, "variable", 0.1).deltaProfit)}; fee rate +10% by ${formatEGP(sensitivity(inputs, "fee", 0.1).deltaProfit)}.`}
            />
          </div>
          <div>
            <p className="mb-2 text-[13px] font-semibold text-navy">Effect of a +10% move on Year-1 operating profit</p>
            <SensitivityChart
              items={SENSITIVITY_VARS.map(({ key, label }) => ({
                label: `${label} +10%`,
                delta: sensitivity(inputs, key, 0.1).deltaProfit,
              }))}
            />
          </div>
        </div>
      </Card>
    </>
  );
}
