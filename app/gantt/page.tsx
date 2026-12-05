"use client";
/**
 * Module 7 — Gantt chart, generated from computeCPM on the same activity
 * model as the Studio, Network, PERT and Crashing pages.
 */
import { useMemo, useState } from "react";
import type { Activity } from "@/lib/types";
import { useStudy } from "@/lib/store";
import { computeCPM, validateActivities } from "@/lib/engines/scheduling";
import { GanttChart } from "@/components/scheduling-charts";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { LECTURE1_ACTIVITIES, LECTURE1_EXPECTED } from "@/lib/data/classroom";

type View = "build" | "lecture1";

export default function GanttPage() {
  const { study } = useStudy();
  const [view, setView] = useState<View>("build");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activities: readonly Activity[] = view === "build" ? study.activities : LECTURE1_ACTIVITIES;
  const unit = view === "build" ? "days" : "weeks";
  const issues = useMemo(() => validateActivities(activities), [activities]);
  const cpm = useMemo(() => {
    if (issues.length > 0) return null;
    try {
      return computeCPM(activities);
    } catch {
      return null;
    }
  }, [activities, issues]);
  const selected = selectedId ? activities.find((a) => a.id === selectedId) : undefined;
  const selectedResult = selectedId && cpm ? cpm.byId[selectedId] : undefined;

  return (
    <>
      <PageHeader
        eyebrow="Module 7 · Gantt Chart"
        title="Gantt Chart"
        description="Bars are drawn directly from the CPM calculation — ES to EF, with slack shown as a dashed extension. Edit a duration or dependency in the Scheduling Studio and this chart moves with it."
        actions={
          <div className="flex gap-1.5" role="group" aria-label="Gantt dataset">
            <Button variant={view === "build" ? "primary" : "secondary"} onClick={() => { setView("build"); setSelectedId(null); }}>
              A–K build
            </Button>
            <Button variant={view === "lecture1" ? "primary" : "secondary"} onClick={() => { setView("lecture1"); setSelectedId(null); }}>
              Lecture 1 — bank
            </Button>
          </div>
        }
      />

      {view === "lecture1" && (
        <p className="mb-4 text-[13px] leading-relaxed text-slate-custom">
          Lecture 1 bank branch: sequential total 42 weeks, Gantt total {LECTURE1_EXPECTED.durationWeeks} weeks,
          critical path {LECTURE1_EXPECTED.criticalPath.join("–")}. Activity c runs weeks 4–13 (after b); the board&apos;s network
          diagram resolves the Gantt bar-start ambiguity (discrepancy D5).
        </p>
      )}

      <Card
        title={view === "build" ? "A–K platform build — Gantt" : "Lecture 1 bank branch — Gantt"}
        subtitle={cpm ? `Project duration ${cpm.projectDuration} ${unit} · ${cpm.criticalPaths.length} critical path${cpm.criticalPaths.length === 1 ? "" : "s"}` : "Schedule invalid"}
      >
        <GanttChart activities={activities} unit={unit} selectedId={selectedId} onSelect={setSelectedId} />
      </Card>

      {selected && selectedResult && (
        <div className="mt-5">
          <Card title={`Activity ${selected.id} — ${selected.name}`}>
            <p className="text-[13px] leading-relaxed text-slate-custom">{selected.description}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone={selectedResult.critical ? "teal" : "neutral"}>
                {selectedResult.critical ? "Critical" : `Slack ${selectedResult.slack} ${unit}`}
              </Badge>
              <Badge>Duration {selected.duration} {unit}</Badge>
              <Badge>ES {selectedResult.es} · EF {selectedResult.ef}</Badge>
              <Badge>LS {selectedResult.ls} · LF {selectedResult.lf}</Badge>
              <Badge>Predecessors: {selected.predecessors.length > 0 ? selected.predecessors.join(", ") : "none (start activity)"}</Badge>
            </div>
            <div className="mt-3">
              <Button variant="secondary" onClick={() => setSelectedId(null)}>Close details</Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
