"use client";
/**
 * Module 7 — Project Scheduling Studio.
 * The activity manager edits study.activities; every table and diagram on
 * this page (and on Gantt / Network / PERT / Crashing) recomputes from the
 * same engine output. Classroom panels are view-only and never overwrite
 * the A–K build.
 *
 * Redesign: the editor card no longer wastes ~600px when no draft is open
 * — it shows a compact empty state with a create action. Activity rows
 * are a dense work list (ID chip, name, timing line, critical badge),
 * not decorative cards. All strings come from the academic dictionary;
 * engine validation messages are localised by code.
 */
import { useMemo, useState } from "react";
import type { Activity } from "@/lib/types";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import { computeCPM, validateActivities } from "@/lib/engines/scheduling";
import { CPMTable, localizeIssue } from "@/components/scheduling-charts";
import {
  Badge, Button, Callout, Card, Field, NumberInput, PageHeader, TextInput,
} from "@/components/ui";
import {
  LECTURE1_ACTIVITIES, LECTURE1_EXPECTED,
  LECTURE2_ACTIVITIES, LECTURE2_EXPECTED,
} from "@/lib/data/classroom";

function blankActivity(suggestedId: string): Activity {
  return {
    id: suggestedId,
    name: "",
    description: "",
    duration: 1,
    predecessors: [],
    optimistic: 1,
    mostLikely: 1,
    pessimistic: 1,
    normalDuration: 1,
    crashDuration: null,
    normalCost: null,
    crashCost: null,
  };
}

function nextId(activities: readonly Activity[]): string {
  for (let code = 65; code <= 90; code++) {
    const id = String.fromCharCode(code);
    if (!activities.some((a) => a.id === id)) return id;
  }
  return `N${activities.length + 1}`;
}

export default function SchedulingPage() {
  const { study, setStudy } = useStudy();
  const { t, formatNumber } = useLocale();
  const activities = study.activities;
  const [draft, setDraft] = useState<Activity | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const issues = useMemo(() => validateActivities(activities), [activities]);
  const cpm = useMemo(() => {
    if (issues.length > 0) return null;
    try {
      return computeCPM(activities);
    } catch {
      return null;
    }
  }, [activities, issues]);

  const startNew = (): void => {
    setDraft(blankActivity(nextId(activities)));
    setEditingId(null);
    setFormError(null);
  };
  const startEdit = (a: Activity): void => {
    setDraft({ ...a, predecessors: [...a.predecessors] });
    setEditingId(a.id);
    setFormError(null);
  };
  const saveDraft = (): void => {
    if (!draft) return;
    if (!draft.id.trim()) {
      setFormError(t.academic.scheduling.errIdRequired);
      return;
    }
    if (!draft.name.trim()) {
      setFormError(t.academic.scheduling.errNameRequired);
      return;
    }
    if (editingId === null && activities.some((a) => a.id === draft.id)) {
      setFormError(t.academic.scheduling.errIdExists(draft.id));
      return;
    }
    if (draft.predecessors.includes(draft.id)) {
      setFormError(t.academic.scheduling.errSelfDep(draft.id));
      return;
    }
    setStudy((s) => ({
      ...s,
      activities:
        editingId === null
          ? [...s.activities, draft]
          : s.activities.map((a) => (a.id === editingId ? draft : a)),
    }));
    setDraft(null);
    setEditingId(null);
    setFormError(null);
  };
  const deleteActivity = (id: string): void => {
    setStudy((s) => ({
      ...s,
      activities: s.activities
        .filter((a) => a.id !== id)
        .map((a) => ({ ...a, predecessors: a.predecessors.filter((p) => p !== id) })),
    }));
    setDeleteConfirmId(null);
    if (editingId === id) {
      setDraft(null);
      setEditingId(null);
    }
  };

  const crashable = draft !== null && draft.crashDuration !== null;
  const setCrashable = (on: boolean): void => {
    setDraft((d) => {
      if (!d) return d;
      if (on) {
        return {
          ...d,
          crashDuration: Math.max(1, d.normalDuration - 1),
          normalCost: d.normalCost ?? 0,
          crashCost: d.crashCost ?? 1000,
        };
      }
      return { ...d, crashDuration: null, normalCost: null, crashCost: null };
    });
  };

  const s = t.academic.scheduling;
  const f = s.fields;

  return (
    <>
      <PageHeader
        eyebrow={s.eyebrow}
        title={s.title}
        description={s.description}
        actions={<Button onClick={startNew}>{s.newActivity}</Button>}
      />

      {issues.length > 0 && (
        <div className="mb-5">
          <Callout tone="danger" title={t.academic.validation.title}>
            <ul className="list-disc ps-5">
              {issues.map((i, idx) => (
                <li key={idx}>{localizeIssue(i, t)}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-5">
        {/* Activity list */}
        <Card
          title={s.activitiesTitle}
          subtitle={
            cpm
              ? s.activitiesSub(activities.length, formatNumber(cpm.projectDuration, 2))
              : s.activitiesSubInvalid(activities.length)
          }
          className="min-w-0 lg:col-span-3"
        >
          <div className="space-y-2">
            {activities.map((a) => {
              const r = cpm?.byId[a.id];
              return (
                <div key={a.id} className="flex flex-wrap items-center gap-2 rounded-md border border-border px-3 py-2.5">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[13px] font-bold ${r?.critical ? "bg-primary text-white" : "bg-primary-50 text-primary-700"}`}>
                    {a.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body font-semibold text-ink">{a.name}</p>
                    <p className="text-caption text-muted">
                      {r
                        ? s.activityMeta(
                            formatNumber(a.duration, 2),
                            a.predecessors.length > 0 ? a.predecessors.join(", ") : s.afterNone,
                            formatNumber(r.es, 2),
                            formatNumber(r.ef, 2),
                            formatNumber(r.slack, 2),
                          )
                        : `${formatNumber(a.duration, 2)} ${t.academic.common.days}`}
                    </p>
                  </div>
                  {r?.critical && <Badge tone="navy">{t.academic.common.critical}</Badge>}
                  <Button variant="secondary" onClick={() => startEdit(a)}>{t.academic.common.editLabel}</Button>
                  {deleteConfirmId === a.id ? (
                    <span className="flex gap-1.5">
                      <Button variant="danger" onClick={() => deleteActivity(a.id)}>{t.academic.common.confirmDelete}</Button>
                      <Button variant="ghost" onClick={() => setDeleteConfirmId(null)}>{t.academic.common.cancel}</Button>
                    </span>
                  ) : (
                    <Button variant="ghost" onClick={() => setDeleteConfirmId(a.id)}>{t.academic.common.deleteLabel}</Button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Editor */}
        <Card title={editingId ? s.editorTitleEdit(editingId) : s.editorTitleNew} subtitle={s.editorSub} className="min-w-0 lg:col-span-2">
          {draft === null ? (
            <div>
              <p className="text-body font-semibold text-ink">{s.emptyEditorTitle}</p>
              <p className="mt-1 text-body leading-relaxed text-muted">{s.emptyEditorBody}</p>
              <div className="mt-4">
                <Button onClick={startNew}>{activities.length === 0 ? s.emptyEditorAction : s.newActivity}</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {formError && (
                <Callout tone="danger" title={s.cannotSave}><p>{formError}</p></Callout>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Field label={f.id}>
                  <TextInput value={draft.id} onChange={(v) => setDraft({ ...draft, id: v.trim() })} ariaLabel={f.id} />
                </Field>
                <Field label={f.duration}>
                  <NumberInput
                    value={draft.duration}
                    min={1}
                    onChange={(v) => setDraft({ ...draft, duration: v, normalDuration: v })}
                    ariaLabel={f.duration}
                  />
                </Field>
              </div>
              <Field label={f.name}>
                <TextInput value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} ariaLabel={f.name} />
              </Field>
              <Field label={f.description}>
                <TextInput value={draft.description} onChange={(v) => setDraft({ ...draft, description: v })} ariaLabel={f.description} />
              </Field>
              <fieldset>
                <legend className="mb-1 block text-label text-ink-soft">{f.predecessors}</legend>
                <div className="flex flex-wrap gap-1.5">
                  {activities.filter((a) => a.id !== draft.id).map((a) => {
                    const checked = draft.predecessors.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        aria-pressed={checked}
                        onClick={() =>
                          setDraft({
                            ...draft,
                            predecessors: checked
                              ? draft.predecessors.filter((p) => p !== a.id)
                              : [...draft.predecessors, a.id],
                          })
                        }
                        className={`rounded-md border px-2.5 py-1.5 text-[12px] font-semibold ${
                          checked ? "border-primary bg-primary-50 text-primary-700" : "border-border bg-surface text-ink-soft hover:bg-bg"
                        }`}
                      >
                        {a.id}
                      </button>
                    );
                  })}
                  {activities.length <= 1 && <span className="text-caption text-muted">{f.noPredecessors}</span>}
                </div>
              </fieldset>
              <div className="grid grid-cols-3 gap-3">
                <Field label={f.optimistic}>
                  <NumberInput value={draft.optimistic} min={1} onChange={(v) => setDraft({ ...draft, optimistic: v })} ariaLabel={f.optimistic} />
                </Field>
                <Field label={f.mostLikely}>
                  <NumberInput value={draft.mostLikely} min={1} onChange={(v) => setDraft({ ...draft, mostLikely: v })} ariaLabel={f.mostLikely} />
                </Field>
                <Field label={f.pessimistic}>
                  <NumberInput value={draft.pessimistic} min={1} onChange={(v) => setDraft({ ...draft, pessimistic: v })} ariaLabel={f.pessimistic} />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-body font-semibold text-ink">
                <input type="checkbox" checked={crashable} onChange={(e) => setCrashable(e.target.checked)} className="h-4 w-4 accent-primary" />
                {f.crashable}
              </label>
              {crashable && (
                <div className="grid grid-cols-3 gap-3">
                  <Field label={f.crashDuration}>
                    <NumberInput value={draft.crashDuration ?? draft.normalDuration} min={1} onChange={(v) => setDraft({ ...draft, crashDuration: v })} ariaLabel={f.crashDuration} />
                  </Field>
                  <Field label={f.normalCost}>
                    <NumberInput value={draft.normalCost ?? 0} min={0} step={100} onChange={(v) => setDraft({ ...draft, normalCost: v })} ariaLabel={f.normalCost} />
                  </Field>
                  <Field label={f.crashCost}>
                    <NumberInput value={draft.crashCost ?? 0} min={0} step={100} onChange={(v) => setDraft({ ...draft, crashCost: v })} ariaLabel={f.crashCost} />
                  </Field>
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <Button onClick={saveDraft}>{editingId ? s.saveEdit : s.saveNew}</Button>
                <Button variant="secondary" onClick={() => { setDraft(null); setEditingId(null); setFormError(null); }}>{s.cancel}</Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* CPM results */}
      <div className="mt-5">
        <Card title={s.cpmTitle} subtitle={s.cpmSub}>
          <CPMTable activities={activities} unit={t.academic.common.days} />
        </Card>
      </div>

      {/* Classroom panels */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title={s.lecture1Title} subtitle={s.lecture1Source} className="min-w-0">
          <CPMTable activities={LECTURE1_ACTIVITIES} unit={t.academic.common.weeks} />
          <p className="mt-3 text-caption leading-relaxed text-muted">
            {s.lecture1Note(
              formatNumber(LECTURE1_EXPECTED.durationWeeks),
              LECTURE1_EXPECTED.criticalPath.join("–"),
              formatNumber(LECTURE1_EXPECTED.slacks.b ?? 0),
              formatNumber(LECTURE1_EXPECTED.slacks.c ?? 0),
              formatNumber(LECTURE1_EXPECTED.slacks.e ?? 0),
              formatNumber(LECTURE1_EXPECTED.slacks.f ?? 0),
            )}
          </p>
        </Card>
        <Card title={s.lecture2Title} subtitle={s.lecture2Source} className="min-w-0">
          <CPMTable activities={LECTURE2_ACTIVITIES} unit={t.academic.common.weeks} />
          <p className="mt-3 text-caption leading-relaxed text-muted">
            {s.lecture2Note(
              formatNumber(LECTURE2_EXPECTED.durationWeeks),
              LECTURE2_EXPECTED.criticalPath.join("–"),
              formatNumber(LECTURE2_EXPECTED.slacks.B ?? 0),
              formatNumber(LECTURE2_EXPECTED.slacks.E ?? 0),
              formatNumber(LECTURE2_EXPECTED.slacks.F ?? 0),
              formatNumber(LECTURE2_EXPECTED.slacks.G ?? 0),
              formatNumber(LECTURE2_EXPECTED.slacks.H ?? 0),
              formatNumber(LECTURE2_EXPECTED.slacks.K ?? 0),
            )}
          </p>
        </Card>
      </div>
    </>
  );
}
