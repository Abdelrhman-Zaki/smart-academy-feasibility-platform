"use client";
/**
 * Module 5 — Scenario Analysis.
 * Three independent assumption sets (Conservative / Base / Optimistic).
 * Each card edits only its own scenario — editing one never touches the
 * others. Payback is formula-driven from each scenario's own monthly
 * cash flow; "not recovered within 36 months" is shown when it never
 * recovers. Operating profit is pre-tax, pre-depreciation.
 */
import { useState } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  DataTable,
  Field,
  NumberInput,
  PageHeader,
} from "@/components/ui";
import { ScenarioProfitChart } from "@/components/charts";
import { useStudy } from "@/lib/store";
import {
  breakEven,
  fixedCostPerMonth,
  grossRatio,
  monthlyCashFlow,
  paybackMonths,
  simpleNetROI,
  validateFinancialInputs,
  variableCostPerEnrolment,
  yearlySummary,
} from "@/lib/engines/finance";
import { BASELINE_SCENARIOS } from "@/lib/data/baseline";
import type { FinancialInputs, Scenario } from "@/lib/types";
import { formatEGP, formatNumber, formatPct } from "@/lib/types";

/** Session-unique counter for duplicated scenario ids (kept out of render scope). */
let duplicateCounter = 0;

/** One editable scenario card — owns its own draft, pushes only valid drafts. */
function ScenarioCard({
  scenario,
  isActive,
  onSelectActive,
  onDuplicate,
  onReset,
  canReset,
}: {
  scenario: Scenario;
  isActive: boolean;
  onSelectActive: () => void;
  onDuplicate: () => void;
  onReset: () => void;
  canReset: boolean;
}) {
  const { setStudy } = useStudy();
  const [draft, setDraft] = useState<FinancialInputs>(scenario.inputs);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset the draft when a different scenario card is shown (React's
  // "adjusting state during render" pattern — see the Financial page).
  const [prevScenarioId, setPrevScenarioId] = useState(scenario.id);
  if (prevScenarioId !== scenario.id) {
    setPrevScenarioId(scenario.id);
    setDraft(scenario.inputs);
    setErrors({});
  }

  // Validate a draft and push it to the shared store only when valid.
  // Runs in the field change handler, not in an effect.
  const commitDraft = (next: FinancialInputs) => {
    setDraft(next);
    const found = validateFinancialInputs(next);
    const map: Record<string, string> = {};
    for (const e of found) map[e.field] = e.message;
    setErrors(map);
    if (found.length === 0) {
      setStudy((prev) => ({
        ...prev,
        scenarios: prev.scenarios.map((sc) =>
          sc.id === scenario.id ? { ...sc, inputs: next } : sc,
        ),
      }));
    }
  };

  const update = (patch: Partial<FinancialInputs>) => commitDraft({ ...draft, ...patch });
  const updateYear = (index: 0 | 1 | 2, value: number) => {
    const next: [number, number, number] = [...draft.enrolmentsByYear];
    next[index] = value;
    commitDraft({ ...draft, enrolmentsByYear: next });
  };
  const hasErrors = Object.keys(errors).length > 0;

  const fixed = fixedCostPerMonth(scenario.inputs);
  const v = variableCostPerEnrolment(scenario.inputs);
  const years = yearlySummary(scenario.inputs);
  const be = breakEven(fixed, scenario.inputs.price, v);

  return (
    <Card
      title={scenario.name}
      subtitle={isActive ? "Active scenario — shown on the Overview dashboard" : "Inactive scenario"}
      action={<Badge tone={isActive ? "teal" : "neutral"}>{isActive ? "Active" : "Inactive"}</Badge>}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Price (EGP)" error={errors.price}>
          <NumberInput value={draft.price} onChange={(n) => update({ price: n })} min={0} ariaLabel={`${scenario.name} price`} />
        </Field>
        <Field label="Fee (% of price)" error={errors.paymentFeePct}>
          <NumberInput value={draft.paymentFeePct * 100} onChange={(n) => update({ paymentFeePct: n / 100 })} min={0} max={100} step={0.1} ariaLabel={`${scenario.name} payment fee percent`} />
        </Field>
        <Field label="Instructor share" error={errors.instructorShare}>
          <NumberInput value={draft.instructorShare} onChange={(n) => update({ instructorShare: n })} min={0} ariaLabel={`${scenario.name} instructor share`} />
        </Field>
        <Field label="Support / enrolment" error={errors.supportCost}>
          <NumberInput value={draft.supportCost} onChange={(n) => update({ supportCost: n })} min={0} ariaLabel={`${scenario.name} support cost`} />
        </Field>
        <Field label="Y1 enrolments / mo" error={errors["enrolmentsByYear.0"]}>
          <NumberInput value={draft.enrolmentsByYear[0] ?? 0} onChange={(n) => updateYear(0, n)} min={0} ariaLabel={`${scenario.name} Year 1 enrolments`} />
        </Field>
        <Field label="Y2 enrolments / mo" error={errors["enrolmentsByYear.1"]}>
          <NumberInput value={draft.enrolmentsByYear[1] ?? 0} onChange={(n) => updateYear(1, n)} min={0} ariaLabel={`${scenario.name} Year 2 enrolments`} />
        </Field>
        <Field label="Y3 enrolments / mo" error={errors["enrolmentsByYear.2"]}>
          <NumberInput value={draft.enrolmentsByYear[2] ?? 0} onChange={(n) => updateYear(2, n)} min={0} ariaLabel={`${scenario.name} Year 3 enrolments`} />
        </Field>
        <Field label="Investment I₀ (EGP)" error={errors.investment}>
          <NumberInput value={draft.investment} onChange={(n) => update({ investment: n })} min={0} ariaLabel={`${scenario.name} investment`} />
        </Field>
        <Field label="Staff salaries / mo" error={errors.fixedStaff}>
          <NumberInput value={draft.fixedStaff} onChange={(n) => update({ fixedStaff: n })} min={0} ariaLabel={`${scenario.name} staff salaries`} />
        </Field>
        <Field label="Hosting / mo" error={errors.hosting}>
          <NumberInput value={draft.hosting} onChange={(n) => update({ hosting: n })} min={0} ariaLabel={`${scenario.name} hosting`} />
        </Field>
        <Field label="Marketing / mo" error={errors.marketing}>
          <NumberInput value={draft.marketing} onChange={(n) => update({ marketing: n })} min={0} ariaLabel={`${scenario.name} marketing`} />
        </Field>
        <Field label="Admin + other / mo" error={errors.admin}>
          <NumberInput
            value={draft.admin + draft.otherFixed}
            onChange={(n) => update({ admin: Math.max(0, n - draft.otherFixed), otherFixed: draft.otherFixed })}
            min={0}
            ariaLabel={`${scenario.name} admin plus other fixed`}
          />
        </Field>
      </div>

      <div className="mt-4 space-y-1 rounded-md bg-navy-50 px-4 py-3 text-[13px]">
        <p>
          <span className="font-semibold text-navy">Variable cost:</span> {formatEGP(v, 2)} / enrolment ·{" "}
          <span className="font-semibold text-navy">Fixed cost:</span> {formatEGP(fixed)} / mo
        </p>
        <p>
          <span className="font-semibold text-navy">Year-1 operating profit:</span>{" "}
          {formatEGP(years.years[0]?.profit ?? 0)} ·{" "}
          <span className="font-semibold text-navy">3-year:</span> {formatEGP(years.totalProfit)}
        </p>
        <p>
          <span className="font-semibold text-navy">Break-even:</span>{" "}
          {be.defined ? `${formatNumber(be.thresholdCeil)} / mo (continuous ${formatNumber(be.continuous, 2)})` : "No break-even — contribution ≤ 0"}
        </p>
      </div>

      {hasErrors && (
        <p className="mt-2 text-[12px] font-medium text-accent">
          Invalid edits — this card keeps showing the last valid assumptions until they are corrected.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {!isActive && (
          <Button variant="primary" onClick={onSelectActive}>
            Set as active
          </Button>
        )}
        <Button variant="secondary" onClick={onDuplicate}>
          Duplicate
        </Button>
        {canReset && (
          <Button variant="secondary" onClick={onReset}>
            Reset to baseline
          </Button>
        )}
      </div>
    </Card>
  );
}

export default function ScenariosPage() {
  const { study, setStudy } = useStudy();

  const duplicate = (scenario: Scenario) => {
    const copy: Scenario = {
      id: `copy-${scenario.id}-${++duplicateCounter}`,
      name: `${scenario.name} (copy)`,
      inputs: {
        ...scenario.inputs,
        enrolmentsByYear: [...scenario.inputs.enrolmentsByYear],
      },
    };
    setStudy((prev) => ({ ...prev, scenarios: [...prev.scenarios, copy] }));
  };

  const resetOne = (scenario: Scenario) => {
    const baseline = BASELINE_SCENARIOS.find((b) => b.id === scenario.id);
    if (!baseline) return;
    setStudy((prev) => ({
      ...prev,
      scenarios: prev.scenarios.map((sc) =>
        sc.id === scenario.id
          ? { ...sc, inputs: { ...baseline.inputs, enrolmentsByYear: [...baseline.inputs.enrolmentsByYear] } }
          : sc,
      ),
    }));
  };

  const comparison = study.scenarios.map((sc) => {
    const fixed = fixedCostPerMonth(sc.inputs);
    const v = variableCostPerEnrolment(sc.inputs);
    const years = yearlySummary(sc.inputs);
    const cashflow = monthlyCashFlow(sc.inputs);
    const payback = paybackMonths(cashflow, sc.inputs.investment);
    const be = breakEven(fixed, sc.inputs.price, v);
    const roi = simpleNetROI(years.totalProfit, sc.inputs.investment);
    const gross = grossRatio(years.totalProfit, sc.inputs.investment);
    return { sc, fixed, v, years, payback, be, roi, gross, finalCash: cashflow[35]?.cumulativeCash ?? 0 };
  });

  return (
    <>
      <PageHeader
        eyebrow="Module 5 · Scenario Analysis"
        title="Scenario Comparison"
        description="Three independent assumption sets. Edit any card — the others are untouched. The active scenario drives the Overview dashboard and the Financial Simulator."
        actions={<Badge tone="navy">Active: {study.scenarios.find((s) => s.id === study.activeScenarioId)?.name ?? "—"}</Badge>}
      />

      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        {study.scenarios.map((sc) => (
          <ScenarioCard
            key={sc.id}
            scenario={sc}
            isActive={sc.id === study.activeScenarioId}
            onSelectActive={() => setStudy((prev) => ({ ...prev, activeScenarioId: sc.id }))}
            onDuplicate={() => duplicate(sc)}
            onReset={() => resetOne(sc)}
            canReset={BASELINE_SCENARIOS.some((b) => b.id === sc.id)}
          />
        ))}
      </div>

      <div className="mb-5">
        <Card title="Comparison table" subtitle="Every figure computed from each scenario's own assumption set — no shared shortcuts">
          <DataTable
            headers={["Metric", ...study.scenarios.map((s) => `${s.name}${s.id === study.activeScenarioId ? " ★" : ""}`)]}
            rows={[
              ["Course price", ...comparison.map((c) => formatEGP(c.sc.inputs.price))],
              ["Year-1 enrolments / mo", ...comparison.map((c) => formatNumber(c.sc.inputs.enrolmentsByYear[0] ?? 0))],
              ["Year-2 enrolments / mo", ...comparison.map((c) => formatNumber(c.sc.inputs.enrolmentsByYear[1] ?? 0))],
              ["Year-3 enrolments / mo", ...comparison.map((c) => formatNumber(c.sc.inputs.enrolmentsByYear[2] ?? 0))],
              ["Year-1 revenue", ...comparison.map((c) => formatEGP(c.years.years[0]?.revenue ?? 0))],
              ["Fixed cost / mo", ...comparison.map((c) => formatEGP(c.fixed))],
              ["Variable cost / enrolment", ...comparison.map((c) => formatEGP(c.v, 2))],
              ["Year-1 operating profit", ...comparison.map((c) => formatEGP(c.years.years[0]?.profit ?? 0))],
              ["3-year operating profit", ...comparison.map((c) => formatEGP(c.years.totalProfit))],
              ["Break-even (threshold / mo)", ...comparison.map((c) => (c.be.defined ? formatNumber(c.be.thresholdCeil) : "No break-even"))],
              ["Break-even revenue / mo", ...comparison.map((c) => (c.be.defined ? formatEGP(c.be.revenue) : "—"))],
              ["Cumulative cash, month 36", ...comparison.map((c) => formatEGP(c.finalCash))],
              ["Payback", ...comparison.map((c) => (c.payback !== null ? `${formatNumber(c.payback, 2)} months` : "Not recovered in 36 mo"))],
              ["Net ROI (simple, 3-year)", ...comparison.map((c) => (Number.isFinite(c.roi) ? formatPct(c.roi) : "—"))],
              ["Gross ratio (3-year)", ...comparison.map((c) => (Number.isFinite(c.gross) ? formatPct(c.gross) : "—"))],
            ]}
            caption="★ marks the active scenario. Operating profit is pre-tax, pre-depreciation. Payback is formula-driven from each scenario's own 36-month cash flow (Month 0 = −I₀)."
          />
        </Card>
      </div>

      <Card title="Operating profit by scenario" subtitle="Year-1 vs 3-year operating profit (pre-tax, pre-depreciation)">
        <ScenarioProfitChart
          data={comparison.map((c) => ({
            name: c.sc.name,
            y1Profit: Math.round(c.years.years[0]?.profit ?? 0),
            totalProfit: Math.round(c.years.totalProfit),
          }))}
        />
        <div className="mt-3">
          <Callout tone="info" title="Reading the comparison">
            The difference between the scenarios is enrolment — roughly{" "}
            {comparison.map((c) => c.sc.inputs.enrolmentsByYear[0] ?? 0).join(" vs ")} paid enrolments per month
            in Year 1 — which is precisely what the platform exists to test. Current payback:{" "}
            {comparison
              .map(
                (c) =>
                  `${c.sc.name} ${c.payback !== null ? `about ${formatNumber(c.payback, 1)} months` : "not recovered in 36 months"}`,
              )
              .join(" · ")}
            .
          </Callout>
        </div>
      </Card>
    </>
  );
}
