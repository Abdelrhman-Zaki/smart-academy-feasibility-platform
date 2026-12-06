"use client";
/**
 * Module 7 — Gantt chart, generated from computeCPM on the same activity
 * model as the Studio, Network, PERT and Crashing pages.
 *
 * Redesign: the chart fills the available width (no dead space below the
 * card), bars are 20px with a solid + hatched treatment for non-critical
 * work, and the selected activity opens a detail panel beside the chart
 * summary instead of floating below an empty page.
 */
import { useMemo, useState } from "react";
import type { Activity } from "@/lib/types";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import { computeCPM, validateActivities } from "@/lib/engines/scheduling";
import { GanttChart } from "@/components/scheduling-charts";
import { localizeIssue } from "@/components/scheduling-charts";
import { Badge, Button, Callout, Card, PageHeader } from "@/components/ui";
import { LECTURE1_ACTIVITIES, LECTURE1_EXPECTED } from "@/lib/data/classroom";

type View = "build" | "lecture1";

export default function GanttPage() {
  const { study } = useStudy();
  const { t, formatNumber } = useLocale();
  const [view, setView] = useState<View>("build");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activities: readonly Activity[] = view === "build" ? study.activities : LECTURE1_ACTIVITIES;
  const unit = view === "build" ? t.academic.common.days : t.academic.common.weeks;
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
        eyebrow={t.academic.gantt.eyebrow}
        title={t.academic.gantt.title}
        description={t.academic.gantt.description}
        actions={
          <div className="flex gap-1.5" role="group" aria-label={t.academic.gantt.title}>
            <Button variant={view === "build" ? "primary" : "secondary"} onClick={() => { setView("build"); setSelectedId(null); }}>
              {t.academic.gantt.viewBuild}
            </Button>
            <Button variant={view === "lecture1" ? "primary" : "secondary"} onClick={() => { setView("lecture1"); setSelectedId(null); }}>
              {t.academic.gantt.viewLecture1}
            </Button>
          </div>
        }
      />

      {view === "lecture1" && (
        <p className="mb-4 text-body leading-relaxed text-muted">
          {t.academic.gantt.lecture1Note(
            formatNumber(LECTURE1_EXPECTED.durationWeeks),
            LECTURE1_EXPECTED.criticalPath.join("–"),
          )}
        </p>
      )}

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
        title={view === "build" ? t.academic.gantt.cardTitleBuild : t.academic.gantt.cardTitleLecture1}
        subtitle={
          cpm
            ? t.academic.gantt.cardSub(formatNumber(cpm.projectDuration, 2), unit, cpm.criticalPaths.length)
            : t.academic.gantt.cardSubInvalid
        }
      >
        <GanttChart activities={activities} unit={unit} selectedId={selectedId} onSelect={setSelectedId} />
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

      <div className="mt-5 grid gap-5 lg:grid-cols-5">
        <Card title={t.academic.gantt.summaryTitle} className="lg:col-span-2">
          <p className="text-body leading-relaxed text-ink-soft">{t.academic.gantt.summaryBody}</p>
        </Card>
        {selected && selectedResult ? (
          <Card title={t.academic.gantt.selectedTitle(selected.id, selected.name)} className="lg:col-span-3">
            <p className="text-body leading-relaxed text-muted">{selected.description}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone={selectedResult.critical ? "navy" : "neutral"}>
                {selectedResult.critical
                  ? t.academic.common.critical
                  : t.academic.gantt.slackBadge(formatNumber(selectedResult.slack, 2), unit)}
              </Badge>
              <Badge>{t.academic.gantt.durationBadge(formatNumber(selected.duration, 2), unit)}</Badge>
              <Badge>{t.academic.gantt.esEfBadge(formatNumber(selectedResult.es, 2), formatNumber(selectedResult.ef, 2))}</Badge>
              <Badge>{t.academic.gantt.lsLfBadge(formatNumber(selectedResult.ls, 2), formatNumber(selectedResult.lf, 2))}</Badge>
              <Badge>
                {t.academic.gantt.predsBadge(
                  selected.predecessors.length > 0 ? selected.predecessors.join(", ") : t.academic.common.startActivity,
                )}
              </Badge>
            </div>
            <div className="mt-3">
              <Button variant="secondary" onClick={() => setSelectedId(null)}>{t.academic.common.close}</Button>
            </div>
          </Card>
        ) : (
          <Card title={t.academic.gantt.detailsTitle} className="lg:col-span-3">
            <p className="text-body leading-relaxed text-muted">
              {t.academic.charts.ganttCaption} {t.academic.charts.ganttSelectHint}
            </p>
          </Card>
        )}
      </div>
    </>
  );
}
