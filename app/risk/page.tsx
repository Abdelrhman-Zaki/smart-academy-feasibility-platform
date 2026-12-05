"use client";
/**
 * Risk Analysis — Module 9 (Blueprint §11).
 *
 * Register table + interactive 5×5 matrix + readiness gate. Scores come
 * from the risk engine (score = P × I); the page never computes a score
 * itself. Every high risk must have an owner and a mitigation before the
 * Final Report can be declared ready.
 */
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  Field,
  Kpi,
  PageHeader,
  Select,
  TextInput,
} from "@/components/ui";
import { useStudy } from "@/lib/store";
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

export default function RiskPage() {
  const { study, setStudy } = useStudy();
  const summary = useMemo(() => riskSummary(study.risks), [study.risks]);
  const grid = useMemo(() => matrixCounts(study.risks), [study.risks]);
  const [filter, setFilter] = useState<{ p: number; i: number } | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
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

  const updateRisk = (id: string, patch: Partial<RiskItem>): void => {
    setStudy((s) => ({
      ...s,
      risks: s.risks.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const deleteRisk = (id: string): void => {
    if (!window.confirm(`Delete risk ${id}? This cannot be undone.`)) return;
    setStudy((s) => ({ ...s, risks: s.risks.filter((r) => r.id !== id) }));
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
      setAddError("Give the risk a short description before adding it.");
      return;
    }
    const errors = validateRiskItem(item);
    if (errors.length > 0) {
      setAddError(errors.join(" "));
      return;
    }
    if (study.risks.some((r) => r.id === id)) {
      setAddError(`A risk with id ${id} already exists.`);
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
        eyebrow="Module 9 · Risk Analysis"
        title="Risk Analysis"
        description="Risk register, scored P × I. Click a matrix cell to filter the register to the risks in that cell. Every high risk needs an owner and a mitigation before the Final Report can be marked ready."
        actions={
          <Button onClick={() => setShowAdd((v) => !v)}>
            {showAdd ? "Close add-risk form" : "Add risk"}
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Risks in register" value={String(summary.total)} sub="Sorted by score, highest first" />
        <Kpi label="High (15–25)" value={String(summary.byBand.High)} tone="accent" sub="Require owner + mitigation" />
        <Kpi label="Medium (8–12)" value={String(summary.byBand.Medium)} tone="gold" sub="Monitored, owner assigned" />
        <Kpi label="Low (1–6)" value={String(summary.byBand.Low)} tone="green" sub={`Average score ${summary.averageScore.toFixed(1)}`} />
      </div>

      {/* Readiness gate */}
      <Card
        title="Report-readiness gate"
        subtitle="The Final Report cannot be declared ready while a high risk is unowned or unmitigated."
        className="mb-5"
      >
        {summary.highRisksComplete ? (
          <Callout tone="success" title="Gate passed — all high risks are owned and mitigated.">
            Every risk scoring 15 or above has a named owner and a written mitigation. The risk section of the Final Report can be declared ready.
          </Callout>
        ) : (
          <Callout tone="danger" title="Gate blocked — high risks without an owner or a mitigation.">
            <ul className="mt-1 list-disc pl-5">
              {summary.highRisksMissingOwnerOrMitigation.map((r) => (
                <li key={r.id}>
                  <strong>{r.id}</strong> — {r.title}
                  {r.owner.trim() === "" ? " (no owner)" : ""}{r.mitigation.trim() === "" ? " (no mitigation)" : ""}
                </li>
              ))}
            </ul>
            <p className="mt-2">Add the missing owner and mitigation in the register below to clear this gate.</p>
          </Callout>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        {/* 5×5 matrix */}
        <Card
          title="Risk matrix (5 × 5)"
          subtitle="Rows = probability, columns = impact. Cell colour follows the band of P × I. Click a cell to filter."
        >
          <div role="group" aria-label="Risk matrix — click a cell to filter the register">
            <div className="grid grid-cols-[28px_repeat(5,1fr)] gap-1">
              <span />
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="pb-1 text-center text-[11px] font-semibold text-slate-custom">
                  I{i}
                </span>
              ))}
              {[5, 4, 3, 2, 1].map((p) => (
                <div key={p} className="contents">
                  <span className="flex items-center justify-center text-[11px] font-semibold text-slate-custom">
                    P{p}
                  </span>
                  {[1, 2, 3, 4, 5].map((i) => {
                    const count = grid[p - 1]?.[i - 1] ?? 0;
                    const band = riskBand(p * i);
                    const selected = filter !== null && filter.p === p && filter.i === i;
                    const bg =
                      band === "High"
                        ? "bg-accent-100 text-accent"
                        : band === "Medium"
                          ? "bg-gold-100 text-[#7a5f06]"
                          : "bg-green-100 text-green";
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleCell(p, i)}
                        aria-pressed={selected}
                        aria-label={`Probability ${p}, impact ${i}: ${count} risk${count === 1 ? "" : "s"}, ${band} band — click to filter`}
                        title={`P${p} × I${i} = ${p * i} (${band}) — ${count} risk${count === 1 ? "" : "s"}`}
                        className={`flex h-11 flex-col items-center justify-center rounded-md border text-[13px] font-bold transition-all ${bg} ${
                          selected ? "border-navy ring-2 ring-navy" : "border-transparent hover:border-navy/40"
                        }`}
                      >
                        {count > 0 ? count : "·"}
                        <span className="text-[10px] font-medium opacity-75">{p * i}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-slate-custom">
            Bands: Low 1–6, Medium 8–12, High 15–25. Scores 7, 13 and 14 cannot occur as P × I
            products, so no score falls between bands — the classification is complete and
            non-overlapping.
          </p>
          {filter && (
            <div className="mt-3 flex items-center gap-2">
              <Badge tone="navy">
                Filter: P{filter.p} × I{filter.i} — {visible.length} risk{visible.length === 1 ? "" : "s"}
              </Badge>
              <Button variant="ghost" onClick={() => setFilter(null)}>Clear filter</Button>
            </div>
          )}
        </Card>

        {/* Register */}
        <Card
          title="Risk register"
          subtitle="Edit probability, impact, owner, mitigation and trigger in place. Scores and bands recompute immediately."
        >
          {visible.length === 0 ? (
            <p className="py-6 text-center text-[14px] text-slate-custom">
              No risks in this cell.
              {filter ? " Clear the matrix filter to see the full register." : ""}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-line text-left">
                    <th scope="col" className="px-2 py-2 font-semibold text-navy-700">ID</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-navy-700">Risk</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-navy-700">Cat.</th>
                    <th scope="col" className="px-2 py-2 text-center font-semibold text-navy-700">P</th>
                    <th scope="col" className="px-2 py-2 text-center font-semibold text-navy-700">I</th>
                    <th scope="col" className="px-2 py-2 text-center font-semibold text-navy-700">Score</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-navy-700">Owner</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-navy-700">Mitigation</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-navy-700">Trigger</th>
                    <th scope="col" className="px-2 py-2" aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => {
                    const score = riskScore(r.probability, r.impact);
                    const band = riskBand(score);
                    const missingOwner = r.owner.trim() === "";
                    const missingMitigation = r.mitigation.trim() === "";
                    return (
                      <tr key={r.id} className="border-b border-navy-100 align-top last:border-0 hover:bg-navy-50/60">
                        <td className="px-2 py-2 font-semibold text-navy">{r.id}</td>
                        <td className="min-w-[180px] px-2 py-2">
                          <TextInput
                            value={r.title}
                            onChange={(v) => updateRisk(r.id, { title: v })}
                            ariaLabel={`Title of risk ${r.id}`}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <Select
                            value={r.category}
                            onChange={(v) => updateRisk(r.id, { category: v as RiskCategory })}
                            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                            ariaLabel={`Category of risk ${r.id}`}
                          />
                        </td>
                        <td className="w-[64px] px-2 py-2">
                          <Select
                            value={String(r.probability)}
                            onChange={(v) => updateRisk(r.id, { probability: Number(v) })}
                            options={SCALE_OPTIONS}
                            ariaLabel={`Probability of risk ${r.id}, 1 to 5`}
                          />
                        </td>
                        <td className="w-[64px] px-2 py-2">
                          <Select
                            value={String(r.impact)}
                            onChange={(v) => updateRisk(r.id, { impact: Number(v) })}
                            options={SCALE_OPTIONS}
                            ariaLabel={`Impact of risk ${r.id}, 1 to 5`}
                          />
                        </td>
                        <td className="px-2 py-2 text-center">
                          <span className="font-bold text-navy tabular-nums">{score}</span>
                          <br />
                          <Badge tone={bandTone(band)}>{band}</Badge>
                          {band === "High" && (missingOwner || missingMitigation) && (
                            <span className="mt-1 block text-[11px] font-semibold text-accent">
                              needs {missingOwner && missingMitigation ? "owner + mitigation" : missingOwner ? "owner" : "mitigation"}
                            </span>
                          )}
                        </td>
                        <td className="min-w-[110px] px-2 py-2">
                          <TextInput
                            value={r.owner}
                            onChange={(v) => updateRisk(r.id, { owner: v })}
                            ariaLabel={`Owner of risk ${r.id}`}
                          />
                        </td>
                        <td className="min-w-[200px] px-2 py-2">
                          <TextInput
                            value={r.mitigation}
                            onChange={(v) => updateRisk(r.id, { mitigation: v })}
                            ariaLabel={`Mitigation of risk ${r.id}`}
                          />
                        </td>
                        <td className="min-w-[160px] px-2 py-2">
                          <TextInput
                            value={r.trigger}
                            onChange={(v) => updateRisk(r.id, { trigger: v })}
                            ariaLabel={`Monitoring trigger of risk ${r.id}`}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <Button variant="danger" onClick={() => deleteRisk(r.id)}>Delete</Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Add-risk form */}
      {showAdd && (
        <Card
          title={`Add a risk — next id ${nextRiskId(study.risks)}`}
          subtitle="The id is assigned automatically. Probability and impact are 1–5; the score and band are derived."
          className="mt-5"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Risk description">
              <TextInput
                value={draft.title}
                onChange={(v) => setDraft({ ...draft, title: v })}
                placeholder="e.g. Enrolment below 150/mo in Year 1"
                ariaLabel="New risk description"
              />
            </Field>
            <Field label="Category">
              <Select
                value={draft.category}
                onChange={(v) => setDraft({ ...draft, category: v as RiskCategory })}
                options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                ariaLabel="New risk category"
              />
            </Field>
            <Field label="Probability (1–5)">
              <Select
                value={String(draft.probability)}
                onChange={(v) => setDraft({ ...draft, probability: Number(v) })}
                options={SCALE_OPTIONS}
                ariaLabel="New risk probability, 1 to 5"
              />
            </Field>
            <Field label="Impact (1–5)">
              <Select
                value={String(draft.impact)}
                onChange={(v) => setDraft({ ...draft, impact: Number(v) })}
                options={SCALE_OPTIONS}
                ariaLabel="New risk impact, 1 to 5"
              />
            </Field>
            <Field label="Owner" hint="Required for high risks (score 15–25).">
              <TextInput
                value={draft.owner}
                onChange={(v) => setDraft({ ...draft, owner: v })}
                placeholder="e.g. Owner"
                ariaLabel="New risk owner"
              />
            </Field>
            <Field label="Monitoring trigger">
              <TextInput
                value={draft.trigger}
                onChange={(v) => setDraft({ ...draft, trigger: v })}
                placeholder="e.g. Monthly enrolment review vs 103 break-even"
                ariaLabel="New risk monitoring trigger"
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Mitigation" hint="Required for high risks (score 15–25).">
                <TextInput
                  value={draft.mitigation}
                  onChange={(v) => setDraft({ ...draft, mitigation: v })}
                  placeholder="e.g. Pre-launch waitlist + paid pilot cohort before full content spend"
                  ariaLabel="New risk mitigation"
                />
              </Field>
            </div>
          </div>
          {addError && (
            <div className="mt-4">
              <Callout tone="danger" title="Cannot add risk">{addError}</Callout>
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <Button onClick={addRisk}>Add risk {nextRiskId(study.risks)}</Button>
            <Button variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
          </div>
        </Card>
      )}
    </>
  );
}
