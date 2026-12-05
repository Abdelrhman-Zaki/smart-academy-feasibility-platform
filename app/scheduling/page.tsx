"use client";
/**
 * Module 7 — Project Scheduling Studio.
 * The activity manager edits study.activities; every table and diagram on
 * this page (and on Gantt / Network / PERT / Crashing) recomputes from the
 * same engine output. Classroom panels are view-only and never overwrite
 * the A–K build.
 */
import { useMemo, useState } from "react";
import type { Activity } from "@/lib/types";
import { useStudy } from "@/lib/store";
import { computeCPM, validateActivities } from "@/lib/engines/scheduling";
import { CPMTable } from "@/components/scheduling-charts";
import {
  Badge, Button, Callout, Card, Field, NumberInput, PageHeader, TextInput,
} from "@/components/ui";
import {
  LECTURE1_ACTIVITIES, LECTURE1_EXPECTED, LECTURE1_SOURCE,
  LECTURE2_ACTIVITIES, LECTURE2_EXPECTED, LECTURE2_SOURCE,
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
      setFormError("Activity id is required.");
      return;
    }
    if (!draft.name.trim()) {
      setFormError("Activity name is required.");
      return;
    }
    if (editingId === null && activities.some((a) => a.id === draft.id)) {
      setFormError(`Activity id "${draft.id}" already exists. Ids must be unique.`);
      return;
    }
    if (draft.predecessors.includes(draft.id)) {
      setFormError(`Activity "${draft.id}" cannot depend on itself.`);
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

  return (
    <>
      <PageHeader
        eyebrow="Module 7 · Scheduling Studio"
        title="Project Scheduling Studio"
        description="The A–K platform build, computed live by the CPM engine. Add, edit or delete activities and every table, Gantt bar, network node, PERT figure and crashing step updates from the same model."
        actions={<Button onClick={startNew}>+ New activity</Button>}
      />

      {issues.length > 0 && (
        <div className="mb-5">
          <Callout tone="danger" title="This activity set has validation errors — CPM, PERT and crashing are paused until they are fixed">
            <ul className="list-disc pl-5">
              {issues.map((i, idx) => (
                <li key={idx}>{i.message}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-5">
        {/* Activity list */}
        <Card title="Activities" subtitle={`${activities.length} activities · ${cpm ? `${cpm.projectDuration} working days` : "invalid schedule"}`} className="lg:col-span-3">
          <div className="space-y-2">
            {activities.map((a) => {
              const r = cpm?.byId[a.id];
              return (
                <div key={a.id} className="flex flex-wrap items-center gap-2 rounded-md border border-line px-3 py-2.5">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[13px] font-bold ${r?.critical ? "bg-teal text-white" : "bg-navy-50 text-navy"}`}>
                    {a.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-navy">{a.name}</p>
                    <p className="text-[12px] text-slate-custom">
                      {a.duration} d · after {a.predecessors.length > 0 ? a.predecessors.join(", ") : "—"}
                      {r ? ` · ES ${r.es} · EF ${r.ef} · slack ${r.slack}` : ""}
                    </p>
                  </div>
                  {r?.critical && <Badge tone="teal">Critical</Badge>}
                  <Button variant="secondary" onClick={() => startEdit(a)}>Edit</Button>
                  {deleteConfirmId === a.id ? (
                    <span className="flex gap-1.5">
                      <Button variant="danger" onClick={() => deleteActivity(a.id)}>Confirm delete</Button>
                      <Button variant="ghost" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
                    </span>
                  ) : (
                    <Button variant="ghost" onClick={() => setDeleteConfirmId(a.id)}>Delete</Button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Editor */}
        <Card title={editingId ? `Edit activity ${editingId}` : "New activity"} subtitle="Deterministic duration = normal duration. Crash data is optional." className="lg:col-span-2">
          {draft === null ? (
            <p className="text-[13px] leading-relaxed text-slate-custom">
              Select an activity to edit it, or create a new one. Predecessors are the activities that must finish before this one starts.
              The engine validates missing predecessors, self-dependencies, cycles, durations and PERT ordering.
            </p>
          ) : (
            <div className="space-y-3">
              {formError && (
                <Callout tone="danger" title="Cannot save"><p>{formError}</p></Callout>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Activity ID">
                  <TextInput value={draft.id} onChange={(v) => setDraft({ ...draft, id: v.trim() })} ariaLabel="Activity ID" />
                </Field>
                <Field label="Duration (working days)">
                  <NumberInput
                    value={draft.duration}
                    min={1}
                    onChange={(v) => setDraft({ ...draft, duration: v, normalDuration: v })}
                    ariaLabel="Duration in working days"
                  />
                </Field>
              </div>
              <Field label="Name">
                <TextInput value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} ariaLabel="Activity name" />
              </Field>
              <Field label="Description">
                <TextInput value={draft.description} onChange={(v) => setDraft({ ...draft, description: v })} ariaLabel="Activity description" />
              </Field>
              <fieldset>
                <legend className="mb-1 block text-[12px] font-semibold text-navy-700">Predecessors</legend>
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
                          checked ? "border-teal bg-teal-100 text-teal-700" : "border-line bg-white text-navy-700 hover:bg-navy-50"
                        }`}
                      >
                        {a.id}
                      </button>
                    );
                  })}
                  {activities.length <= 1 && <span className="text-[12px] text-slate-custom">No other activities yet.</span>}
                </div>
              </fieldset>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Optimistic (To)">
                  <NumberInput value={draft.optimistic} min={1} onChange={(v) => setDraft({ ...draft, optimistic: v })} ariaLabel="Optimistic duration" />
                </Field>
                <Field label="Most likely (Tm)">
                  <NumberInput value={draft.mostLikely} min={1} onChange={(v) => setDraft({ ...draft, mostLikely: v })} ariaLabel="Most likely duration" />
                </Field>
                <Field label="Pessimistic (Tp)">
                  <NumberInput value={draft.pessimistic} min={1} onChange={(v) => setDraft({ ...draft, pessimistic: v })} ariaLabel="Pessimistic duration" />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-[13px] font-semibold text-navy">
                <input type="checkbox" checked={crashable} onChange={(e) => setCrashable(e.target.checked)} className="h-4 w-4 accent-[#0E7C7B]" />
                Crashable (can be shortened at a cost)
              </label>
              {crashable && (
                <div className="grid grid-cols-3 gap-3">
                  <Field label="Crash duration">
                    <NumberInput value={draft.crashDuration ?? draft.normalDuration} min={1} onChange={(v) => setDraft({ ...draft, crashDuration: v })} ariaLabel="Crash duration" />
                  </Field>
                  <Field label="Normal cost (EGP)">
                    <NumberInput value={draft.normalCost ?? 0} min={0} step={100} onChange={(v) => setDraft({ ...draft, normalCost: v })} ariaLabel="Normal cost" />
                  </Field>
                  <Field label="Crash cost (EGP)">
                    <NumberInput value={draft.crashCost ?? 0} min={0} step={100} onChange={(v) => setDraft({ ...draft, crashCost: v })} ariaLabel="Crash cost" />
                  </Field>
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <Button onClick={saveDraft}>{editingId ? "Save changes" : "Add activity"}</Button>
                <Button variant="secondary" onClick={() => { setDraft(null); setEditingId(null); setFormError(null); }}>Cancel</Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* CPM results */}
      <div className="mt-5">
        <Card title="CPM results — A–K build" subtitle="Forward pass: ES = max predecessor EF (0 for starts). Backward pass: LF = min successor LS (project duration for terminals). Slack = LS − ES.">
          <CPMTable activities={activities} unit="days" />
        </Card>
      </div>

      {/* Classroom panels */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title="Classroom — Lecture 1: bank new branch" subtitle={LECTURE1_SOURCE}>
          <CPMTable activities={LECTURE1_ACTIVITIES} unit="weeks" />
          <p className="mt-3 text-[12px] leading-relaxed text-slate-custom">
            Expected: duration {LECTURE1_EXPECTED.durationWeeks} weeks; critical path {LECTURE1_EXPECTED.criticalPath.join("–")};
            slacks b {LECTURE1_EXPECTED.slacks.b}, c {LECTURE1_EXPECTED.slacks.c}, e {LECTURE1_EXPECTED.slacks.e}, f {LECTURE1_EXPECTED.slacks.f}.
            Sequential total 42 weeks; Gantt total 20 weeks. The board&apos;s network diagram shows c→g and f→g (discrepancies D5/D6 in the blueprint).
          </p>
        </Card>
        <Card title="Classroom — Lecture 2: CPM exercise" subtitle={LECTURE2_SOURCE}>
          <CPMTable activities={LECTURE2_ACTIVITIES} unit="weeks" />
          <p className="mt-3 text-[12px] leading-relaxed text-slate-custom">
            Expected: duration {LECTURE2_EXPECTED.durationWeeks} weeks; critical path {LECTURE2_EXPECTED.criticalPath.join("–")};
            slacks B {LECTURE2_EXPECTED.slacks.B}, E {LECTURE2_EXPECTED.slacks.E}, F {LECTURE2_EXPECTED.slacks.F},
            G {LECTURE2_EXPECTED.slacks.G}, H {LECTURE2_EXPECTED.slacks.H}, K {LECTURE2_EXPECTED.slacks.K}.
            The lecture&apos;s &ldquo;precedes&rdquo; column lists successors; predecessors here are the inverse.
          </p>
        </Card>
      </div>
    </>
  );
}
