"use client";
/**
 * Risk Analysis — Module 9 (Blueprint §11).
 *
 * Register table + interactive 5×5 matrix + readiness gate. Scores come
 * from the risk engine (score = P × I); the page never computes a score
 * itself. Every high risk must have an owner and a mitigation before the
 * Final Report can be declared ready.
 *
 * Layout: the register is full-width (the matrix sits above it) so the
 * table fits at 1440px without page-level horizontal overflow; at
 * narrow widths the table scrolls inside its own card. Text fields are
 * wrapping textareas so titles, mitigations and triggers are readable,
 * not truncated single-line inputs. Deletes use an inline two-step
 * confirm — no native window.confirm.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  Field,
  Kpi,
  Ltr,
  PageHeader,
  Select,
  TextInput,
} from "@/components/ui";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import type { RiskCategory, RiskItem } from "@/lib/types";
import { riskBand } from "@/lib/types";
import {
  matrixCounts,
  riskScore,
  riskSummary,
  validateRiskItem,
} from "@/lib/engines/risk";

const CATEGORIES: RiskCategory[] = ["Market", "Operational", "Financial", "Technical"];
const SCALE_OPTIONS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }));

function bandTone(band: "Low" | "Medium" | "High"): "green" | "gold" | "accent" {
  if (band === "High") return "accent";
  if (band === "Medium") return "gold";
  return "green";
}

/** Next free risk id: one above the highest existing R-NN number. */
function nextRiskId(risks: readonly RiskItem[]): string {
  let max = 0;
  for (const r of risks) {
    const match = /^R-(\d+)$/.exec(r.id);
    if (match?.[1]) max = Math.max(max, Number(match[1]));
  }
  return `R-${String(max + 1).padStart(2, "0")}`;
}

/** Wrapping multi-line input for register text cells — titles,
 *  mitigations and triggers must be readable, not truncated. The
 *  textarea grows to fit its content, so no text is ever clipped. */
function AreaInput({
  value,
  onChange,
  ariaLabel,
  rows = 2,
}: {
  value: string;
  onChange: (v: string) => void;
  ariaLabel: string;
  rows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      aria-label={ariaLabel}
      value={value}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      className="w-full overflow-hidden rounded-md border border-border bg-surface px-2.5 py-1.5 text-[13px] leading-snug text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
    />
  );
}

export default function RiskPage() {
  const { study, setStudy } = useStudy();
  const { t, formatNumber } = useLocale();
  const tr = t.riskReport.risk;
  const summary = useMemo(() => riskSummary(study.risks), [study.risks]);
  const grid = useMemo(() => matrixCounts(study.risks), [study.risks]);
  const [filter, setFilter] = useState<{ p: number; i: number } | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);
  const addFormRef = useRef<HTMLDivElement | null>(null);
  const [draft, setDraft] = useState({
    title: "",
    category: "Market" as RiskCategory,
    probability: 3,
    impact: 3,
    owner: "",
    mitigation: "",
    trigger: "",
  });

  const sorted = useMemo(
    () =>
      [...study.risks].sort(
        (a, b) => riskScore(b.probability, b.impact) - riskScore(a.probability, a.impact),
      ),
    [study.risks],
  );
  const visible = filter
    ? sorted.filter((r) => r.probability === filter.p && r.impact === filter.i)
    : sorted;

  const categoryLabel = (c: RiskCategory): string =>
    c === "Market"
      ? tr.categoryMarket
      : c === "Operational"
        ? tr.categoryOperational
        : c === "Financial"
          ? tr.categoryFinancial
          : tr.categoryTechnical;

  const bandLabel = (band: "Low" | "Medium" | "High"): string =>
    band === "High" ? tr.bandHigh : band === "Medium" ? tr.bandMedium : tr.bandLow;

  // Opening the add form scrolls it into view — it lives below the fold.
  useEffect(() => {
    if (showAdd) addFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [showAdd]);

  const updateRisk = (id: string, patch: Partial<RiskItem>): void => {
    setStudy((s) => ({
      ...s,
      risks: s.risks.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const deleteRisk = (id: string): void => {
    setStudy((s) => ({ ...s, risks: s.risks.filter((r) => r.id !== id) }));
    setConfirmDeleteId(null);
  };

  const addRisk = (): void => {
    const id = nextRiskId(study.risks);
    const item: RiskItem = {
      id,
      title: draft.title.trim(),
      category: draft.category,
      probability: draft.probability,
      impact: draft.impact,
      owner: draft.owner.trim(),
      mitigation: draft.mitigation.trim(),
      trigger: draft.trigger.trim(),
    };
    if (item.title === "") {
      setAddError(tr.addErrorEmptyTitle);
      return;
    }
    const errors = validateRiskItem(item);
    if (errors.length > 0) {
      setAddError(errors.join(" "));
      return;
    }
    if (study.risks.some((r) => r.id === id)) {
      setAddError(tr.addErrorDuplicate(id));
      return;
    }
    setStudy((s) => ({ ...s, risks: [...s.risks, item] }));
    setDraft({ title: "", category: "Market", probability: 3, impact: 3, owner: "", mitigation: "", trigger: "" });
    setAddError(null);
    setShowAdd(false);
  };

  const toggleCell = (p: number, i: number): void => {
    setFilter((f) => (f && f.p === p && f.i === i ? null : { p, i }));
  };

  return (
    <>
      <PageHeader
        eyebrow={tr.eyebrow}
        title={tr.title}
        description={tr.description}
        actions={
          <Button onClick={() => setShowAdd((v) => !v)}>
            {showAdd ? tr.closeAddForm : tr.addRisk}
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={tr.kpiTotal} value={formatNumber(summary.total)} sub={tr.kpiTotalSub} />
        <Kpi label={tr.kpiHigh} value={formatNumber(summary.byBand.High)} tone="accent" sub={tr.kpiHighSub} />
        <Kpi label={tr.kpiMedium} value={formatNumber(summary.byBand.Medium)} tone="gold" sub={tr.kpiMediumSub} />
        <Kpi label={tr.kpiLow} value={formatNumber(summary.byBand.Low)} tone="green" sub={tr.kpiLowSub(formatNumber(summary.averageScore, 1))} />
      </div>

      {/* Readiness gate — title and content agree about the state. */}
      <Card
        title={summary.highRisksComplete ? tr.gateTitlePassed : tr.gateTitleBlocked}
        subtitle={summary.highRisksComplete ? tr.gateSubtitlePassed : tr.gateSubtitleBlocked}
        className="mb-5"
      >
        {summary.highRisksComplete ? (
          <Callout tone="success" title={tr.gatePassedTitle}>
            {tr.gatePassedBody}
          </Callout>
        ) : (
          <Callout tone="danger" title={tr.gateBlockedTitle}>
            <ul className="mt-1 list-disc ps-5">
              {summary.highRisksMissingOwnerOrMitigation.map((r) => (
                <li key={r.id}>
                  <strong><Ltr>{r.id}</Ltr></strong> — {r.title}
                  {r.owner.trim() === "" ? ` ${tr.missingOwner}` : ""}{r.mitigation.trim() === "" ? ` ${tr.missingMitigation}` : ""}
                </li>
              ))}
            </ul>
            <p className="mt-2">{tr.gateBlockedBody}</p>
          </Callout>
        )}
      </Card>

      {/* 5×5 matrix — full-width card so cells are legible; the grid
          mirrors automatically in RTL (P axis on the inline-start side). */}
      <Card
        title={tr.matrixTitle}
        subtitle={tr.matrixSubtitle}
        className="mb-5"
      >
        <div className="mx-auto max-w-xl">
          <div role="group" aria-label={tr.matrixAria}>
            <div className="grid grid-cols-[28px_repeat(5,1fr)] gap-1">
              <span />
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="pb-1 text-center text-[11px] font-semibold text-muted">
                  <Ltr>I{i}</Ltr>
                </span>
              ))}
              {[5, 4, 3, 2, 1].map((p) => (
                <div key={p} className="contents">
                  <span className="flex items-center justify-center text-[11px] font-semibold text-muted">
                    <Ltr>P{p}</Ltr>
                  </span>
                  {[1, 2, 3, 4, 5].map((i) => {
                    const count = grid[p - 1]?.[i - 1] ?? 0;
                    const band = riskBand(p * i);
                    const selected = filter !== null && filter.p === p && filter.i === i;
                    const bg =
                      band === "High"
                        ? "bg-danger-bg text-danger"
                        : band === "Medium"
                          ? "bg-warning-bg text-warning"
                          : "bg-success-bg text-success";
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleCell(p, i)}
                        aria-pressed={selected}
                        aria-label={tr.cellLabel(p, i, count, bandLabel(band))}
                        title={tr.cellTitle(p, i, count, bandLabel(band))}
                        className={`flex h-12 flex-col items-center justify-center rounded-md border text-[13px] font-bold transition-colors ${bg} ${
                          selected ? "border-primary ring-2 ring-primary" : "border-transparent hover:border-primary/40"
                        }`}
                      >
                        {count > 0 ? formatNumber(count) : "·"}
                        <span className="text-[10px] font-medium opacity-75"><Ltr>{p * i}</Ltr></span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-success-bg ring-1 ring-success-border" aria-hidden /> {tr.legendLow}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-warning-bg ring-1 ring-warning-border" aria-hidden /> {tr.legendMedium}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-danger-bg ring-1 ring-danger-border" aria-hidden /> {tr.legendHigh}
            </span>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">{tr.bandsNote}</p>
          {filter && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone="navy">
                {tr.filterBadge(filter.p, filter.i, visible.length)}
              </Badge>
              <Button variant="ghost" onClick={() => setFilter(null)}>{tr.clearFilter}</Button>
            </div>
          )}
        </div>
      </Card>

      {/* Register — full width; the table scrolls inside its card at
          narrow widths, never the page. */}
      <Card
        title={tr.registerTitle}
        subtitle={tr.registerSubtitle}
      >
        {visible.length === 0 ? (
          <p className="py-6 text-center text-[14px] text-muted">
            {tr.registerEmpty}
            {filter ? ` ${tr.registerEmptyHint}` : ""}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-border text-start">
                  <th scope="col" className="px-2 py-2 font-semibold text-ink-soft">{tr.colId}</th>
                  <th scope="col" className="min-w-[170px] px-2 py-2 font-semibold text-ink-soft">{tr.colRisk}</th>
                  <th scope="col" className="w-[148px] px-1 py-2 font-semibold text-ink-soft">{tr.colCategory}</th>
                  <th scope="col" className="w-[76px] px-1 py-2 text-center font-semibold text-ink-soft">{tr.colProbability}</th>
                  <th scope="col" className="w-[76px] px-1 py-2 text-center font-semibold text-ink-soft">{tr.colImpact}</th>
                  <th scope="col" className="w-[76px] px-2 py-2 text-center font-semibold text-ink-soft">{tr.colScore}</th>
                  <th scope="col" className="min-w-[110px] px-2 py-2 font-semibold text-ink-soft">{tr.colOwner}</th>
                  <th scope="col" className="min-w-[170px] px-2 py-2 font-semibold text-ink-soft">{tr.colMitigation}</th>
                  <th scope="col" className="min-w-[130px] px-2 py-2 font-semibold text-ink-soft">{tr.colTrigger}</th>
                  <th scope="col" className="w-[86px] px-2 py-2" aria-label={tr.colActions} />
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => {
                  const score = riskScore(r.probability, r.impact);
                  const band = riskBand(score);
                  const missingOwner = r.owner.trim() === "";
                  const missingMitigation = r.mitigation.trim() === "";
                  const confirming = confirmDeleteId === r.id;
                  return (
                    <tr key={r.id} className="border-b border-border align-top last:border-0 hover:bg-bg">
                      <td className="whitespace-nowrap px-2 py-2 font-semibold text-primary">
                        <Ltr>{r.id}</Ltr>
                      </td>
                      <td className="px-2 py-2">
                        <AreaInput
                          value={r.title}
                          onChange={(v) => updateRisk(r.id, { title: v })}
                          ariaLabel={tr.titleAria(r.id)}
                        />
                      </td>
                      <td className="px-1 py-2">
                        <Select
                          value={r.category}
                          onChange={(v) => updateRisk(r.id, { category: v as RiskCategory })}
                          options={CATEGORIES.map((c) => ({ value: c, label: categoryLabel(c) }))}
                          ariaLabel={tr.categoryAria(r.id)}
                        />
                      </td>
                      <td className="px-1 py-2">
                        <Select
                          value={String(r.probability)}
                          onChange={(v) => updateRisk(r.id, { probability: Number(v) })}
                          options={SCALE_OPTIONS}
                          ariaLabel={tr.probabilityAria(r.id)}
                        />
                      </td>
                      <td className="px-1 py-2">
                        <Select
                          value={String(r.impact)}
                          onChange={(v) => updateRisk(r.id, { impact: Number(v) })}
                          options={SCALE_OPTIONS}
                          ariaLabel={tr.impactAria(r.id)}
                        />
                      </td>
                      <td className="px-2 py-2 text-center">
                        <span className="tnum font-bold text-ink">{formatNumber(score)}</span>
                        <br />
                        <Badge tone={bandTone(band)}>{bandLabel(band)}</Badge>
                        {band === "High" && (missingOwner || missingMitigation) && (
                          <span className="mt-1 block text-[11px] font-semibold text-danger">
                            {missingOwner && missingMitigation
                              ? tr.needsOwnerMitigation
                              : missingOwner
                                ? tr.needsOwner
                                : tr.needsMitigation}
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-2">
                        <AreaInput
                          value={r.owner}
                          onChange={(v) => updateRisk(r.id, { owner: v })}
                          ariaLabel={tr.ownerAria(r.id)}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <AreaInput
                          value={r.mitigation}
                          onChange={(v) => updateRisk(r.id, { mitigation: v })}
                          ariaLabel={tr.mitigationAria(r.id)}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <AreaInput
                          value={r.trigger}
                          onChange={(v) => updateRisk(r.id, { trigger: v })}
                          ariaLabel={tr.triggerAria(r.id)}
                        />
                      </td>
                      <td className="px-2 py-2">
                        {confirming ? (
                          <span className="flex flex-col gap-1">
                            <span className="text-[11px] font-semibold text-danger">{tr.deleteConfirm}</span>
                            <Button variant="danger" onClick={() => deleteRisk(r.id)}>{tr.deleteYes}</Button>
                            <Button variant="ghost" onClick={() => setConfirmDeleteId(null)}>{tr.deleteCancel}</Button>
                          </span>
                        ) : (
                          <Button variant="danger" onClick={() => setConfirmDeleteId(r.id)}>{tr.delete}</Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add-risk form */}
      {showAdd && (
        <div ref={addFormRef} className="mt-5 scroll-mt-5">
          <Card
            title={tr.addTitle(nextRiskId(study.risks))}
            subtitle={tr.addSubtitle}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={tr.fieldDescription}>
                <TextInput
                  value={draft.title}
                  onChange={(v) => setDraft({ ...draft, title: v })}
                  placeholder={tr.placeholderDescription}
                  ariaLabel={tr.fieldDescription}
                />
              </Field>
              <Field label={tr.fieldCategory}>
                <Select
                  value={draft.category}
                  onChange={(v) => setDraft({ ...draft, category: v as RiskCategory })}
                  options={CATEGORIES.map((c) => ({ value: c, label: categoryLabel(c) }))}
                  ariaLabel={tr.fieldCategory}
                />
              </Field>
              <Field label={tr.fieldProbability}>
                <Select
                  value={String(draft.probability)}
                  onChange={(v) => setDraft({ ...draft, probability: Number(v) })}
                  options={SCALE_OPTIONS}
                  ariaLabel={tr.fieldProbability}
                />
              </Field>
              <Field label={tr.fieldImpact}>
                <Select
                  value={String(draft.impact)}
                  onChange={(v) => setDraft({ ...draft, impact: Number(v) })}
                  options={SCALE_OPTIONS}
                  ariaLabel={tr.fieldImpact}
                />
              </Field>
              <Field label={tr.fieldOwner} hint={tr.fieldOwnerHint}>
                <TextInput
                  value={draft.owner}
                  onChange={(v) => setDraft({ ...draft, owner: v })}
                  placeholder={tr.placeholderOwner}
                  ariaLabel={tr.fieldOwner}
                />
              </Field>
              <Field label={tr.fieldTrigger}>
                <TextInput
                  value={draft.trigger}
                  onChange={(v) => setDraft({ ...draft, trigger: v })}
                  placeholder={tr.placeholderTrigger}
                  ariaLabel={tr.fieldTrigger}
                />
              </Field>
              <div className="md:col-span-2">
                <Field label={tr.fieldMitigation} hint={tr.fieldMitigationHint}>
                  <TextInput
                    value={draft.mitigation}
                    onChange={(v) => setDraft({ ...draft, mitigation: v })}
                    placeholder={tr.placeholderMitigation}
                    ariaLabel={tr.fieldMitigation}
                  />
                </Field>
              </div>
            </div>
            {addError && (
              <div className="mt-4">
                <Callout tone="danger" title={tr.addErrorTitle}>{addError}</Callout>
              </div>
            )}
            <div className="mt-4 flex gap-2">
              <Button onClick={addRisk}>{tr.addButton(nextRiskId(study.risks))}</Button>
              <Button variant="secondary" onClick={() => setShowAdd(false)}>{tr.cancel}</Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
