"use client";
/**
 * Module 7 — Network diagram & critical path, generated from computeCPM
 * on the same activity model as the Studio, Gantt, PERT and Crashing.
 */
import { useMemo, useState } from "react";
import type { Activity } from "@/lib/types";
import { useStudy } from "@/lib/store";
import { computeCPM, validateActivities } from "@/lib/engines/scheduling";
import { NetworkDiagram } from "@/components/scheduling-charts";
import { Button, Card, PageHeader } from "@/components/ui";
import {
  LECTURE1_ACTIVITIES, LECTURE1_EXPECTED,
  LECTURE2_ACTIVITIES, LECTURE2_EXPECTED,
} from "@/lib/data/classroom";

type View = "build" | "lecture1" | "lecture2";

const VIEWS: { id: View; label: string; unit: string }[] = [
  { id: "build", label: "A–K build", unit: "days" },
  { id: "lecture1", label: "Lecture 1 — bank", unit: "weeks" },
  { id: "lecture2", label: "Lecture 2 — CPM", unit: "weeks" },
];

export default function NetworkPage() {
  const { study } = useStudy();
  const [view, setView] = useState<View>("build");
  const viewMeta = VIEWS.find((v) => v.id === view) ?? VIEWS[0];
  const activities: readonly Activity[] =
    view === "build" ? study.activities : view === "lecture1" ? LECTURE1_ACTIVITIES : LECTURE2_ACTIVITIES;
  const issues = useMemo(() => validateActivities(activities), [activities]);
  const cpm = useMemo(() => {
    if (issues.length > 0) return null;
    try {
      return computeCPM(activities);
    } catch {
      return null;
    }
  }, [activities, issues]);

  return (
    <>
      <PageHeader
        eyebrow="Module 7 · Network Diagram & Critical Path"
        title="Network Diagram & Critical Path"
        description="Nodes are layered by topological depth from the same CPM result as the Studio and Gantt. Editing a dependency in the Studio re-layers this diagram automatically."
        actions={
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Network dataset">
            {VIEWS.map((v) => (
              <Button key={v.id} variant={view === v.id ? "primary" : "secondary"} onClick={() => setView(v.id)}>
                {v.label}
              </Button>
            ))}
          </div>
        }
      />

      <Card
        title={`${viewMeta?.label} — network diagram`}
        subtitle={cpm ? `Project duration ${cpm.projectDuration} ${viewMeta?.unit}` : "Schedule invalid"}
      >
        <NetworkDiagram activities={activities} unit={viewMeta?.unit ?? "days"} />
        {cpm && (
          <div className="mt-4 flex flex-wrap gap-2">
            {cpm.criticalPaths.map((p, i) => (
              <span key={i} className="rounded-md bg-teal-100 px-3 py-1.5 text-[13px] font-semibold text-teal-700">
                Critical path {cpm.criticalPaths.length > 1 ? `${i + 1}: ` : ": "}{p.join(" – ")}
              </span>
            ))}
          </div>
        )}
      </Card>

      {view === "lecture1" && (
        <p className="mt-4 text-[13px] leading-relaxed text-slate-custom">
          Expected: duration {LECTURE1_EXPECTED.durationWeeks} weeks; critical path {LECTURE1_EXPECTED.criticalPath.join("–")}.
          The board&apos;s network diagram shows c→g and f→g, which is why c and f have slacks 6 and 2 (not 7 and 3) — discrepancy D6.
        </p>
      )}
      {view === "lecture2" && (
        <p className="mt-4 text-[13px] leading-relaxed text-slate-custom">
          Expected: duration {LECTURE2_EXPECTED.durationWeeks} weeks; critical path {LECTURE2_EXPECTED.criticalPath.join("–")}.
          The lecture&apos;s &ldquo;precedes&rdquo; column lists successors; this diagram uses the inverse (predecessors).
        </p>
      )}
    </>
  );
}
