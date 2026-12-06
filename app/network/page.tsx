"use client";
/**
 * Module 7 — Network diagram & critical path, generated from computeCPM
 * on the same activity model as the Studio, Gantt, PERT and Crashing.
 *
 * Redesign: nodes are 208×104px with 12–14px text and four data lines
 * (duration, name, ES/EF, LS/LF/slack) plus an explicit "Critical" text
 * tag on critical nodes. The diagram fills the card; critical paths are
 * listed as text chips below it. The SVG coordinate system stays
 * LTR-logical in both locales — dependency direction never mirrors.
 */
import { useMemo, useState } from "react";
import type { Activity } from "@/lib/types";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import { computeCPM, validateActivities } from "@/lib/engines/scheduling";
import { NetworkDiagram, CPMTable, localizeIssue } from "@/components/scheduling-charts";
import { Button, Callout, Card, PageHeader } from "@/components/ui";
import {
  LECTURE1_ACTIVITIES, LECTURE1_EXPECTED,
  LECTURE2_ACTIVITIES, LECTURE2_EXPECTED,
} from "@/lib/data/classroom";

type View = "build" | "lecture1" | "lecture2";

export default function NetworkPage() {
  const { study } = useStudy();
  const { t, formatNumber } = useLocale();
  const [view, setView] = useState<View>("build");

  const VIEWS: { id: View; label: string; unit: string }[] = [
    { id: "build", label: t.academic.network.viewBuild, unit: t.academic.common.days },
    { id: "lecture1", label: t.academic.network.viewLecture1, unit: t.academic.common.weeks },
    { id: "lecture2", label: t.academic.network.viewLecture2, unit: t.academic.common.weeks },
  ];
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
        eyebrow={t.academic.network.eyebrow}
        title={t.academic.network.title}
        description={t.academic.network.description}
        actions={
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.academic.network.title}>
            {VIEWS.map((v) => (
              <Button key={v.id} variant={view === v.id ? "primary" : "secondary"} onClick={() => setView(v.id)}>
                {v.label}
              </Button>
            ))}
          </div>
        }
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

      <Card
        title={t.academic.network.cardTitle(viewMeta?.label ?? "")}
        subtitle={
          cpm
            ? t.academic.network.cardSub(formatNumber(cpm.projectDuration, 2), viewMeta?.unit ?? "")
            : t.academic.network.cardSubInvalid
        }
      >
        <NetworkDiagram activities={activities} unit={viewMeta?.unit ?? ""} />
        {cpm && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
            {cpm.criticalPaths.map((p, i) => (
              <span key={i} className="rounded-md bg-success-bg px-3 py-1.5 text-[13px] font-semibold text-success">
                {t.academic.charts.criticalPath(i + 1, cpm.criticalPaths.length, p.join(" – "))}
              </span>
            ))}
          </div>
        )}
      </Card>

      <p className="mt-4 text-body leading-relaxed text-muted">{t.academic.network.structureNote}</p>
      <div className="mt-5">
        <Card
          title={t.academic.scheduling.cpmTitle}
          subtitle={t.academic.scheduling.cpmSub}
        >
          <CPMTable activities={activities} unit={viewMeta?.unit ?? ""} />
        </Card>
      </div>
      {view === "lecture1" && (
        <p className="mt-2 text-body leading-relaxed text-muted">
          {t.academic.network.lecture1Note(
            formatNumber(LECTURE1_EXPECTED.durationWeeks),
            LECTURE1_EXPECTED.criticalPath.join("–"),
          )}
        </p>
      )}
      {view === "lecture2" && (
        <p className="mt-2 text-body leading-relaxed text-muted">
          {t.academic.network.lecture2Note(
            formatNumber(LECTURE2_EXPECTED.durationWeeks),
            LECTURE2_EXPECTED.criticalPath.join("–"),
          )}
        </p>
      )}
    </>
  );
}
