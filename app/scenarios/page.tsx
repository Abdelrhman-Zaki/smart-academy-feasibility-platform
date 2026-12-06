"use client";
/**
 * Module 5 — Scenario Analysis (redesigned).
 * Comparison workspace: scenario cards are distinguishable by name and
 * by an explicit Active/Inactive label (never colour alone); Admin and
 * Other fixed costs are SEPARATE fields (the old merged field silently
 * kept otherFixed — audit finding 10); scenarios can be DELETED with a
 * localised inline confirmation (never window.confirm); the comparison
 * table highlights the active column.
 */
import { useState } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  Field,
  NumberInput,
  PageHeader,
} from "@/components/ui";
import { Ltr } from "@/components/ui";
import { ScenarioProfitChart } from "@/components/charts";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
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

/** Session-unique counter for duplicated scenario ids (kept out of render scope). */
let duplicateCounter = 0;

/** Localised display name: baseline ids map to the dictionary; copies keep their base name + "(copy)". */
function useScenarioName() {
  const { t } = useLocale();
  return (sc: Scenario | undefined): string => {
    const names = t.business.scenarioNames;
    if (!sc) return names.unknown;
    if (sc.id === "conservative") return names.conservative;
    if (sc.id === "base") return names.base;
    if (sc.id === "optimistic") return names.optimistic;
    const copy = /^copy-(conservative|base|optimistic)-\d+$/.exec(sc.id);
    if (copy) {
      const base = copy[1] === "conservative" ? names.conservative : copy[1] === "base" ? names.base : names.optimistic;
      return `${base} ${names.copySuffix}`;
    }
    return sc.name;
  };
}

function ScenarioCard({
  scenario,
  displayName,
  isActive,
  onSelectActive,
  onDuplicate,
  onReset,
  onDelete,
  canReset,
  canDelete,
}: {
  scenario: Scenario;
  displayName: string;
  isActive: boolean;
  onSelectActive: () => void;
  onDuplicate: () => void;
  onReset: () => void;
  onDelete: () => void;
  canReset: boolean;
  canDelete: boolean;
}) {
  const { t, formatCurrencyEGP, formatNumber } = useLocale();
  const s = t.business.scenarios;
  const { setStudy } = useStudy();
  const [draft, setDraft] = useState<FinancialInputs>(scenario.inputs);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [prevScenarioId, setPrevScenarioId] = useState(scenario.id);
  if (prevScenarioId !== scenario.id) {
    setPrevScenarioId(scenario.id);
    setDraft(scenario.inputs);
    setErrors({});
    setConfirmDelete(false);
  }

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
      className="min-w-0"
      title={displayName}
      subtitle={isActive ? s.cardActive : s.cardInactive}
      action={<Badge tone={isActive ? "teal" : "neutral"}>{isActive ? s.activePill : s.inactivePill}</Badge>}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label={s.priceLabel} error={errors.price}>
          <NumberInput value={draft.price} onChange={(n) => update({ price: n })} min={0} ariaLabel={`${displayName} ${s.priceLabel}`} />
        </Field>
        <Field label={s.feeLabel} error={errors.paymentFeePct}>
          <NumberInput value={draft.paymentFeePct * 100} onChange={(n) => update({ paymentFeePct: n / 100 })} min={0} max={100} step={0.1} ariaLabel={`${displayName} ${s.feeLabel}`} />
        </Field>
        <Field label={s.instructorLabel} error={errors.instructorShare}>
          <NumberInput value={draft.instructorShare} onChange={(n) => update({ instructorShare: n })} min={0} ariaLabel={`${displayName} ${s.instructorLabel}`} />
        </Field>
        <Field label={s.supportLabel} error={errors.supportCost}>
          <NumberInput value={draft.supportCost} onChange={(n) => update({ supportCost: n })} min={0} ariaLabel={`${displayName} ${s.supportLabel}`} />
        </Field>
        <Field label={s.y1Label} error={errors["enrolmentsByYear.0"]}>
          <NumberInput value={draft.enrolmentsByYear[0] ?? 0} onChange={(n) => updateYear(0, n)} min={0} ariaLabel={`${displayName} ${s.y1Label}`} />
        </Field>
        <Field label={s.y2Label} error={errors["enrolmentsByYear.1"]}>
          <NumberInput value={draft.enrolmentsByYear[1] ?? 0} onChange={(n) => updateYear(1, n)} min={0} ariaLabel={`${displayName} ${s.y2Label}`} />
        </Field>
        <Field label={s.y3Label} error={errors["enrolmentsByYear.2"]}>
          <NumberInput value={draft.enrolmentsByYear[2] ?? 0} onChange={(n) => updateYear(2, n)} min={0} ariaLabel={`${displayName} ${s.y3Label}`} />
        </Field>
        <Field label={s.investmentLabel} error={errors.investment}>
          <NumberInput value={draft.investment} onChange={(n) => update({ investment: n })} min={0} ariaLabel={`${displayName} ${s.investmentLabel}`} />
        </Field>
        <Field label={s.staffLabel} error={errors.fixedStaff}>
          <NumberInput value={draft.fixedStaff} onChange={(n) => update({ fixedStaff: n })} min={0} ariaLabel={`${displayName} ${s.staffLabel}`} />
        </Field>
        <Field label={s.hostingLabel} error={errors.hosting}>
          <NumberInput value={draft.hosting} onChange={(n) => update({ hosting: n })} min={0} ariaLabel={`${displayName} ${s.hostingLabel}`} />
        </Field>
        <Field label={s.marketingLabel} error={errors.marketing}>
          <NumberInput value={draft.marketing} onChange={(n) => update({ marketing: n })} min={0} ariaLabel={`${displayName} ${s.marketingLabel}`} />
        </Field>
        <Field label={s.adminLabel} error={errors.admin}>
          <NumberInput value={draft.admin} onChange={(n) => update({ admin: n })} min={0} ariaLabel={`${displayName} ${s.adminLabel}`} />
        </Field>
        <Field label={s.otherLabel} error={errors.otherFixed}>
          <NumberInput value={draft.otherFixed} onChange={(n) => update({ otherFixed: n })} min={0} ariaLabel={`${displayName} ${s.otherLabel}`} />
        </Field>
      </div>

      <div className="mt-4 space-y-1 rounded-md bg-primary-50 px-4 py-3 text-supporting">
        <p>
          <span className="font-semibold text-ink">{s.summaryVariable}</span> {formatCurrencyEGP(v, 2)} {s.summaryPerEnrolment} ·{" "}
          <span className="font-semibold text-ink">{s.summaryFixed}</span> {formatCurrencyEGP(fixed)} {s.summaryPerMonth}
        </p>
        <p>
          <span className="font-semibold text-ink">{s.summaryY1Profit}</span>{" "}
          {formatCurrencyEGP(years.years[0]?.profit ?? 0)} ·{" "}
          <span className="font-semibold text-ink">{s.summaryY3}</span> {formatCurrencyEGP(years.totalProfit)}
        </p>
        <p>
          <span className="font-semibold text-ink">{s.summaryBreakEven}</span>{" "}
          {be.defined ? s.summaryContinuous(formatNumber(be.thresholdCeil), formatNumber(be.continuous, 2)) : s.summaryBreakEvenNone}
        </p>
      </div>

      {hasErrors && (
        <p className="mt-2 text-caption font-medium text-danger">{s.invalidNote}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {!isActive && (
          <Button variant="primary" onClick={onSelectActive}>{s.setActive}</Button>
        )}
        <Button variant="secondary" onClick={onDuplicate}>{s.duplicate}</Button>
        {canReset && (
          <Button variant="secondary" onClick={onReset}>{s.reset}</Button>
        )}
        {canDelete && !confirmDelete && (
          <Button variant="danger" onClick={() => setConfirmDelete(true)}>{s.delete}</Button>
        )}
      </div>

      {canDelete && confirmDelete && (
        <div className="mt-3">
          <Callout tone="danger" title={s.deleteConfirmTitle}>
            {s.deleteConfirmBody(displayName)}
            <div className="mt-2 flex flex-wrap gap-2">
              <Button variant="danger" onClick={onDelete}>{s.deleteConfirmYes}</Button>
              <Button variant="secondary" onClick={() => setConfirmDelete(false)}>{s.deleteCancel}</Button>
            </div>
          </Callout>
        </div>
      )}
      {!canDelete && (
        <p className="mt-3 text-caption text-muted">{s.cannotDeleteActive}</p>
      )}
    </Card>
  );
}

export default function ScenariosPage() {
  const { study, setStudy, deleteScenario } = useStudy();
  const { t, formatCurrencyEGP, formatNumber, formatPercent } = useLocale();
  const s = t.business.scenarios;
  const scenarioName = useScenarioName();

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

  const metricRows: { label: string; values: string[] }[] = [
    { label: s.metricPrice, values: comparison.map((c) => formatCurrencyEGP(c.sc.inputs.price)) },
    { label: s.metricY1, values: comparison.map((c) => formatNumber(c.sc.inputs.enrolmentsByYear[0] ?? 0)) },
    { label: s.metricY2, values: comparison.map((c) => formatNumber(c.sc.inputs.enrolmentsByYear[1] ?? 0)) },
    { label: s.metricY3, values: comparison.map((c) => formatNumber(c.sc.inputs.enrolmentsByYear[2] ?? 0)) },
    { label: s.metricY1Revenue, values: comparison.map((c) => formatCurrencyEGP(c.years.years[0]?.revenue ?? 0)) },
    { label: s.metricFixed, values: comparison.map((c) => formatCurrencyEGP(c.fixed)) },
    { label: s.metricVariable, values: comparison.map((c) => formatCurrencyEGP(c.v, 2)) },
    { label: s.metricY1Profit, values: comparison.map((c) => formatCurrencyEGP(c.years.years[0]?.profit ?? 0)) },
    { label: s.metricY3Profit, values: comparison.map((c) => formatCurrencyEGP(c.years.totalProfit)) },
    { label: s.metricBreakEven, values: comparison.map((c) => (c.be.defined ? formatNumber(c.be.thresholdCeil) : s.noBreakEven)) },
    { label: s.metricBreakEvenRevenue, values: comparison.map((c) => (c.be.defined ? formatCurrencyEGP(c.be.revenue) : "—")) },
    { label: s.metricFinalCash, values: comparison.map((c) => formatCurrencyEGP(c.finalCash)) },
    { label: s.metricPayback, values: comparison.map((c) => (c.payback !== null ? s.paybackMonths(formatNumber(c.payback, 2)) : s.paybackNone)) },
    { label: s.metricRoiNet, values: comparison.map((c) => (Number.isFinite(c.roi) ? formatPercent(c.roi) : "—")) },
    { label: s.metricRoiGross, values: comparison.map((c) => (Number.isFinite(c.gross) ? formatPercent(c.gross) : "—")) },
  ];

  return (
    <>
      <PageHeader
        eyebrow={s.eyebrow}
        title={s.title}
        description={s.description}
        actions={<Badge tone="navy">{s.activeBadge(scenarioName(study.scenarios.find((sc) => sc.id === study.activeScenarioId) ?? study.scenarios[0]))}</Badge>}
      />

      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        {study.scenarios.map((sc) => (
          <ScenarioCard
            key={sc.id}
            scenario={sc}
            displayName={scenarioName(sc)}
            isActive={sc.id === study.activeScenarioId}
            onSelectActive={() => setStudy((prev) => ({ ...prev, activeScenarioId: sc.id }))}
            onDuplicate={() => duplicate(sc)}
            onReset={() => resetOne(sc)}
            onDelete={() => deleteScenario(sc.id)}
            canReset={BASELINE_SCENARIOS.some((b) => b.id === sc.id)}
            canDelete={sc.id !== study.activeScenarioId}
          />
        ))}
      </div>

      <div className="mb-5">
        <Card title={s.comparisonTitle} subtitle={s.comparisonSubtitle}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-table">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="px-3 py-2 ps-0 text-start font-semibold text-ink-soft">{s.metricHeader}</th>
                  {study.scenarios.map((sc) => {
                    const isActive = sc.id === study.activeScenarioId;
                    return (
                      <th key={sc.id} scope="col" className={`px-3 py-2 text-end font-semibold ${isActive ? "bg-primary-50 text-ink" : "text-ink-soft"}`}>
                        <Ltr>{scenarioName(sc)}</Ltr>
                        {isActive && <span className="block text-caption font-semibold text-primary">{s.activeMarker}</span>}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {metricRows.map((row) => (
                  <tr key={row.label} className="border-b border-border last:border-0 hover:bg-bg">
                    <th scope="row" className="px-3 py-2 ps-0 text-start font-medium text-ink">{row.label}</th>
                    {row.values.map((val, i) => {
                      const isActive = study.scenarios[i]?.id === study.activeScenarioId;
                      return (
                        <td key={i} className={`tnum whitespace-nowrap px-3 py-2 text-end ${isActive ? "bg-primary-50 font-semibold text-ink" : "text-ink-soft"}`}>
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-caption text-muted">{s.comparisonCaption}</p>
        </Card>
      </div>

      <Card title={s.chartTitle} subtitle={s.chartSubtitle}>
        <ScenarioProfitChart
          data={comparison.map((c) => ({
            name: scenarioName(c.sc),
            y1Profit: Math.round(c.years.years[0]?.profit ?? 0),
            totalProfit: Math.round(c.years.totalProfit),
          }))}
        />
        <div className="mt-3">
          <Callout tone="info" title={s.readingTitle}>
            {s.readingBody(
              comparison.map((c) => formatNumber(c.sc.inputs.enrolmentsByYear[0] ?? 0)).join(" / "),
              comparison
                .map((c) =>
                  s.readingPayback(
                    scenarioName(c.sc),
                    c.payback !== null ? s.readingPaybackAbout(formatNumber(c.payback, 1)) : s.readingPaybackNone,
                  ),
                )
                .join(" · "),
            )}
          </Callout>
        </div>
      </Card>
    </>
  );
}
