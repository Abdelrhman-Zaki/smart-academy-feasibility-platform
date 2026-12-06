"use client";
/**
 * Module 3 — Technical & Operational Analysis (redesigned).
 * Personnel edits are DRAFT-then-commit: role inputs edit local draft
 * state only, and the shared store (and therefore the financial model
 * on every screen) changes only when the user confirms. The personnel
 * table total is the active scenario's fixedStaff — one source of truth.
 */
import { useState } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  DataTable,
  EvidenceBadge,
  Field,
  NumberInput,
  PageHeader,
} from "@/components/ui";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import { fixedCostPerMonth } from "@/lib/engines/finance";

const BASE_SPLIT_TOTAL = 54000;

export default function TechnicalPage() {
  const { study, setStudy } = useStudy();
  const { t, formatCurrencyEGP } = useLocale();
  const tech = t.business.technical;
  const active =
    study.scenarios.find((s) => s.id === study.activeScenarioId) ?? study.scenarios[0];
  const inputs = active?.inputs;

  // Draft role costs: local numbers only until Apply. Role names and
  // responsibilities always come from the current locale's dictionary
  // at render time, so a locale switch never leaves stale-language text.
  const scaleRoles = (total: number) =>
    tech.roles.map((r) => Math.round((r.monthlyCost * total) / BASE_SPLIT_TOTAL));
  const [draftCosts, setDraftCosts] = useState(() => scaleRoles(inputs?.fixedStaff ?? BASE_SPLIT_TOTAL));
  const [prevScenarioId, setPrevScenarioId] = useState(study.activeScenarioId);
  if (prevScenarioId !== study.activeScenarioId) {
    setPrevScenarioId(study.activeScenarioId);
    setDraftCosts(scaleRoles(inputs?.fixedStaff ?? BASE_SPLIT_TOTAL));
  }
  const draftRoles = tech.roles.map((r, i) => ({ ...r, monthlyCost: draftCosts[i] ?? r.monthlyCost }));

  if (!inputs || !active) {
    return <Callout tone="danger" title={tech.noScenarioTitle}>{tech.noScenarioBody}</Callout>;
  }

  const draftTotal = draftCosts.reduce((s, c) => s + c, 0);
  const fixedStaff = inputs.fixedStaff;
  const committedTotal = fixedStaff;
  const draftDirty = draftTotal !== committedTotal;
  const fixedTotal = fixedCostPerMonth(inputs);

  const updateDraftRole = (index: number, monthlyCost: number) => {
    setDraftCosts((prev) => prev.map((c, i) => (i === index ? monthlyCost : c)));
  };

  const applyDraft = () => {
    const sum = draftCosts.reduce((s, c) => s + c, 0);
    setStudy((prev) => ({
      ...prev,
      scenarios: prev.scenarios.map((sc) =>
        sc.id === active.id ? { ...sc, inputs: { ...sc.inputs, fixedStaff: sum } } : sc,
      ),
    }));
  };

  const discardDraft = () => setDraftCosts(scaleRoles(fixedStaff));

  const resyncRoles = () => setDraftCosts(scaleRoles(fixedStaff));

  // The committed split (what the model actually uses) vs the draft.
  const inSync = !draftDirty;

  return (
    <>
      <PageHeader
        eyebrow={tech.eyebrow}
        title={tech.title}
        description={tech.description}
        actions={<Badge tone="navy">{tech.activeScenario(active.name)}</Badge>}
      />

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title={tech.checklistTitle} subtitle={tech.checklistSubtitle} className="min-w-0">
          <ul className="space-y-3">
            {tech.checklist.map((c) => (
              <li key={c.item} className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-body font-medium text-ink">{c.item}</p>
                  <p className="mt-0.5 text-supporting leading-relaxed text-muted">{c.detail}</p>
                </div>
                <Badge tone={c.status === tech.statusReady ? "green" : c.status === tech.statusPlanned ? "gold" : "neutral"}>{c.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={tech.hostingTitle} subtitle={tech.hostingSubtitle} className="min-w-0">
          <DataTable
            headers={[tech.hostingRequirement, tech.hostingCost, tech.hostingWhere]}
            rows={tech.hostingRows.map((r) => [r.req, r.cost, r.where])}
          />
          <p className="mt-3 text-supporting leading-relaxed text-muted">
            {tech.hostingNote} <EvidenceBadge kind="assumption" />
          </p>
        </Card>
      </div>

      <div className="mb-5">
        <Card
          title={tech.personnelTitle}
          subtitle={tech.personnelSubtitle}
          action={<Badge tone={inSync ? "green" : "accent"}>{inSync ? tech.inSync : tech.outOfSync}</Badge>}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            {draftRoles.map((r, i) => (
              <Field key={r.role} label={tech.roleLabel(r.role, r.count)} hint={r.responsibility}>
                <NumberInput
                  value={r.monthlyCost}
                  onChange={(n) => updateDraftRole(i, Math.max(0, n))}
                  min={0}
                  ariaLabel={tech.roleLabel(r.role, r.count)}
                />
              </Field>
            ))}
          </div>
          <p className="mt-2 text-caption text-muted">{tech.draftHint}</p>
          {draftDirty && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Callout tone="warning" title={tech.draftPending}>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button variant="primary" onClick={applyDraft}>{tech.applyDraft}</Button>
                  <Button variant="secondary" onClick={discardDraft}>{tech.discardDraft}</Button>
                </div>
              </Callout>
            </div>
          )}
          <div className="mt-4 rounded-md bg-primary-50 px-4 py-3 text-body">
            <p>
              <span className="font-semibold text-ink">{tech.personnelTotal(formatCurrencyEGP(draftTotal))}</span>
              {"  =  "}
              <span className="font-semibold text-ink">{tech.fixedStaffLine(active.name, formatCurrencyEGP(fixedStaff))}</span>
            </p>
            <p className="mt-1 text-supporting text-muted">
              {tech.totalFixedLine(active.name, formatCurrencyEGP(fixedTotal), formatCurrencyEGP(fixedStaff), formatCurrencyEGP(inputs.hosting), formatCurrencyEGP(inputs.marketing), formatCurrencyEGP(inputs.admin), formatCurrencyEGP(inputs.otherFixed))}{" "}
              {tech.instructorsLine(formatCurrencyEGP(inputs.instructorShare))}
            </p>
          </div>
          {!inSync && (
            <div className="mt-3">
              <Callout tone="warning" title={tech.outOfSyncTitle}>
                {tech.outOfSyncBody(formatCurrencyEGP(draftTotal), active.name, formatCurrencyEGP(fixedStaff))}
                <div className="mt-2">
                  <Button variant="secondary" onClick={resyncRoles}>
                    {tech.resyncButton(formatCurrencyEGP(fixedStaff))}
                  </Button>
                </div>
              </Callout>
            </div>
          )}
          <p className="mt-3 text-caption text-muted">{tech.splitNote}</p>
        </Card>
      </div>

      <Card title={tech.workflowsTitle} subtitle={tech.workflowsSubtitle}>
        <div className="space-y-6">
          {tech.workflows.map((w) => (
            <section key={w.name} aria-label={w.name}>
              <div className="flex flex-wrap items-baseline gap-2 border-b border-border pb-2">
                <h3 className="text-subsection text-ink">{w.name}</h3>
                <p className="text-supporting text-muted">{w.description}</p>
              </div>
              <ol className="mt-2 space-y-2">
                {w.steps.map((s, i) => (
                  <li key={s.step} className="flex gap-3 rounded-md border border-border bg-bg px-3 py-2">
                    <span className="tnum flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-caption font-bold text-white">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-supporting font-medium text-ink">{s.step}</p>
                      <p className="mt-0.5 text-caption leading-relaxed text-muted">
                        <span className="font-semibold text-ink-soft">{tech.ownerLabel}</span> {s.owner} ·{" "}
                        <span className="font-semibold text-ink-soft">{tech.failureLabel}</span> {s.failure}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </Card>
    </>
  );
}
