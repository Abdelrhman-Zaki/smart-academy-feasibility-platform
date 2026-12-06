"use client";
/**
 * Shared scheduling visuals — generated from computeCPM output only.
 * Gantt bars and network nodes are never hand-drawn: every position comes
 * from the engine's ES/EF/LS/LF and topological order, so editing a
 * dependency in the Studio updates every diagram consistently.
 *
 * Quiet Precision restyle (Dec 2026): primary-blue tokens, larger nodes
 * and bars, non-critical bars are solid + hatched (never empty outlines),
 * critical is encoded by fill + border + an explicit text tag, never by
 * colour alone. All labels come from the academic dictionary.
 *
 * DIRECTION: the SVG coordinate system is LTR-logical in both locales —
 * time flows left to right and predecessors sit left of successors.
 * Only the surrounding chrome (captions, legends, chips) is translated.
 * Never mirror numerical axes, data order, or dependency direction.
 */
import { useMemo } from "react";
import type { Activity } from "@/lib/types";
import { computeCPM, validateActivities } from "@/lib/engines/scheduling";
import type { ActivityValidationIssue } from "@/lib/engines/scheduling";
import { useLocale, type Dict } from "@/lib/i18n";
import { Callout, DataTable } from "./ui";

/** Localise an engine validation issue by its `code` (never render the
 *  English engine message directly). */
export function localizeIssue(issue: ActivityValidationIssue, t: Dict): string {
  const id = issue.activityId ?? "?";
  switch (issue.code) {
    case "duplicate-id":
      return t.academic.validation.duplicateId(id);
    case "missing-predecessor": {
      const m = issue.message.match(/predecessor "([^"]+)"/);
      return t.academic.validation.missingPredecessor(id, m?.[1] ?? "?");
    }
    case "self-dependency":
      return t.academic.validation.selfDependency(id);
    case "cycle": {
      const m = issue.message.match(/detected: (.+?)\./);
      return t.academic.validation.cycle(m?.[1] ?? "?");
    }
    case "invalid-duration":
      return t.academic.validation.invalidDuration(id);
    case "invalid-pert-order":
      return t.academic.validation.invalidPertOrder(id);
    case "invalid-crash-duration":
      return t.academic.validation.invalidCrashDuration(id);
    case "invalid-crash-cost":
      return t.academic.validation.invalidCrashCost(id);
  }
}

/* ------------------------------------------------------------------ */
/* CPM results table + critical paths                                  */
/* ------------------------------------------------------------------ */

export function CPMTable({ activities, unit }: { activities: readonly Activity[]; unit: string }) {
  const { t, formatNumber } = useLocale();
  const issues = useMemo(() => validateActivities(activities), [activities]);
  const cpm = useMemo(() => {
    if (issues.length > 0) return null;
    try {
      return computeCPM(activities);
    } catch {
      return null;
    }
  }, [activities, issues]);

  if (issues.length > 0) {
    return (
      <Callout tone="danger" title={t.academic.validation.unavailableTitle}>
        <ul className="list-disc ps-5">
          {issues.map((i, idx) => (
            <li key={idx}>{localizeIssue(i, t)}</li>
          ))}
        </ul>
      </Callout>
    );
  }
  if (!cpm) {
    return <Callout tone="danger" title={t.academic.validation.unavailableTitle}>{t.academic.validation.unavailableBody}</Callout>;
  }
  const byId = new Map(activities.map((a) => [a.id, a]));
  const h = t.academic.charts.headers;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <span className="rounded-md bg-primary px-3 py-1.5 text-[13px] font-semibold text-white">
          {t.academic.charts.projectDuration(formatNumber(cpm.projectDuration, 2), unit)}
        </span>
        {cpm.criticalPaths.map((p, i) => (
          <span key={i} className="rounded-md bg-success-bg px-3 py-1.5 text-[13px] font-semibold text-success">
            {t.academic.charts.criticalPath(i + 1, cpm.criticalPaths.length, p.join(" – "))}
          </span>
        ))}
      </div>
      <DataTable
        headers={[h.activity, h.name, h.dur, h.es, h.ef, h.ls, h.lf, h.slack, h.criticalCol]}
        rows={cpm.results.map((r) => {
          const a = byId.get(r.id);
          return [
            <span key="id" className="font-bold">{r.id}</span>,
            a?.name ?? "",
            formatNumber(a?.duration ?? 0, 2),
            formatNumber(r.es, 2),
            formatNumber(r.ef, 2),
            formatNumber(r.ls, 2),
            formatNumber(r.lf, 2),
            formatNumber(r.slack, 2),
            r.critical ? t.academic.common.yes : t.academic.common.no,
          ];
        })}
        caption={t.academic.charts.caption(unit)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gantt chart (SVG)                                                   */
/* ------------------------------------------------------------------ */

const GANTT_ROW_H = 46;
const GANTT_LABEL_W = 230;
const GANTT_AXIS_H = 28;

export function GanttChart({
  activities,
  unit,
  selectedId,
  onSelect,
}: {
  activities: readonly Activity[];
  unit: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const { t, formatNumber } = useLocale();
  const issues = useMemo(() => validateActivities(activities), [activities]);
  const cpm = useMemo(() => {
    if (issues.length > 0) return null;
    try {
      return computeCPM(activities);
    } catch {
      return null;
    }
  }, [activities, issues]);

  if (issues.length > 0 || !cpm) {
    return (
      <Callout tone="danger" title={t.academic.validation.ganttUnavailableTitle}>
        {t.academic.validation.ganttUnavailableBody}
      </Callout>
    );
  }

  const ordered = cpm.topologicalOrder;
  const byId = new Map(activities.map((a) => [a.id, a]));
  const duration = cpm.projectDuration;
  const pxPerDay = duration <= 40 ? 18 : duration <= 75 ? 14 : 10;
  const width = GANTT_LABEL_W + Math.ceil(duration * pxPerDay) + 64;
  const height = GANTT_AXIS_H + ordered.length * GANTT_ROW_H + 10;
  const x = (t: number): number => GANTT_LABEL_W + t * pxPerDay;
  const tickStep = duration > 100 ? 10 : duration > 50 ? 5 : 2;
  const ticks: number[] = [];
  for (let tt = 0; tt <= duration; tt += tickStep) ticks.push(tt);
  if (ticks[ticks.length - 1] !== duration) ticks.push(duration);

  return (
    <div>
      <div className="overflow-x-auto" dir="ltr">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={t.academic.charts.ganttAria(formatNumber(duration, 2), unit)}
          className="block"
        >
          <defs>
            <marker id="gantt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#667085" />
            </marker>
            <marker id="gantt-arrow-crit" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#2855A6" />
            </marker>
            {/* Diagonal hatch: non-critical bars are solid + patterned, never empty outlines. */}
            <pattern id="gantt-hatch" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <rect width="7" height="7" fill="#DCE6F2" />
              <line x1="0" y1="0" x2="0" y2="7" stroke="#B9CBE4" strokeWidth="2" />
            </pattern>
          </defs>
          {/* Time axis */}
          {ticks.map((tt) => (
            <g key={tt}>
              <line x1={x(tt)} y1={GANTT_AXIS_H - 6} x2={x(tt)} y2={height - 4} stroke="#E5E7EB" strokeWidth={1} />
              <text x={x(tt)} y={GANTT_AXIS_H - 10} fontSize={12} fill="#667085" textAnchor="middle">
                {formatNumber(tt)}
              </text>
            </g>
          ))}
          <text x={GANTT_LABEL_W - 8} y={GANTT_AXIS_H - 10} fontSize={12} fontWeight={600} fill="#172033" textAnchor="end">
            {t.academic.charts.unitLabel} ({unit})
          </text>
          {/* Dependency connectors (under the bars) */}
          {ordered.map((id) => {
            const a = byId.get(id);
            const r = cpm.byId[id];
            if (!a || !r) return null;
            const row = ordered.indexOf(id);
            const y2 = GANTT_AXIS_H + row * GANTT_ROW_H + GANTT_ROW_H / 2;
            return a.predecessors.map((p) => {
              const pr = cpm.byId[p];
              const prow = ordered.indexOf(p);
              if (!pr || prow < 0) return null;
              const y1 = GANTT_AXIS_H + prow * GANTT_ROW_H + GANTT_ROW_H / 2;
              const x1 = x(pr.ef);
              const x2 = x(r.es);
              const mid = (x1 + x2) / 2;
              const criticalEdge = pr.critical && r.critical && Math.abs(r.es - pr.ef) < 1e-9;
              return (
                <path
                  key={`${p}-${id}`}
                  d={`M ${x1} ${y1} L ${mid} ${y1} L ${mid} ${y2} L ${x2} ${y2}`}
                  fill="none"
                  stroke={criticalEdge ? "#2855A6" : "#667085"}
                  strokeWidth={criticalEdge ? 2 : 1}
                  markerEnd={criticalEdge ? "url(#gantt-arrow-crit)" : "url(#gantt-arrow)"}
                />
              );
            });
          })}
          {/* Rows */}
          {ordered.map((id, row) => {
            const a = byId.get(id);
            const r = cpm.byId[id];
            if (!a || !r) return null;
            const y = GANTT_AXIS_H + row * GANTT_ROW_H;
            const cy = y + GANTT_ROW_H / 2;
            const isSelected = selectedId === id;
            const barW = Math.max(3, a.duration * pxPerDay);
            return (
              <g
                key={id}
                onClick={onSelect ? () => onSelect(id) : undefined}
                style={onSelect ? { cursor: "pointer" } : undefined}
              >
                {row % 2 === 1 && <rect x={0} y={y} width={width} height={GANTT_ROW_H} fill="#F7F8FA" />}
                {isSelected && <rect x={0} y={y} width={width} height={GANTT_ROW_H} fill="#EEF2FA" />}
                <text x={8} y={cy - 2} fontSize={13} fontWeight={600} fill="#172033">
                  {a.id} — {a.name.length > 26 ? `${a.name.slice(0, 26)}…` : a.name}
                </text>
                <text x={8} y={cy + 14} fontSize={11} fill="#667085">
                  {formatNumber(a.duration, 2)} {unit} · ES {formatNumber(r.es, 2)}
                </text>
                {/* Slack extension (EF → LF) */}
                {r.slack > 0 && (
                  <rect
                    x={x(r.ef)}
                    y={cy - 8}
                    width={Math.max(2, r.slack * pxPerDay)}
                    height={16}
                    fill="#FFFFFF"
                    stroke="#667085"
                    strokeDasharray="4 3"
                    rx={2}
                  />
                )}
                {/* Activity bar: critical = solid primary; non-critical = solid + hatch. */}
                <rect
                  x={x(r.es)}
                  y={cy - 10}
                  width={barW}
                  height={20}
                  rx={3}
                  fill={r.critical ? "#2855A6" : "url(#gantt-hatch)"}
                  stroke={r.critical ? "#1F4488" : "#2855A6"}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
                <text
                  x={(r.slack > 0 ? x(r.lf) : x(r.es) + barW) + 6}
                  y={cy + 4}
                  fontSize={12}
                  fill="#3D465C"
                >
                  {formatNumber(a.duration, 2)}
                  {r.slack > 0 ? t.academic.charts.slackSuffix(formatNumber(r.slack, 2)) : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {/* Legend: shape + text, not colour alone. */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-4 w-8 rounded-sm bg-primary" aria-hidden="true" />
          {t.academic.charts.legendCritical}
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-4 w-8 rounded-sm border border-primary"
            style={{ background: "repeating-linear-gradient(45deg, #DCE6F2 0 4px, #B9CBE4 4px 6px)" }}
            aria-hidden="true"
          />
          {t.academic.charts.legendNonCritical}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-4 w-8 rounded-sm border border-dashed border-muted bg-surface" aria-hidden="true" />
          {t.academic.charts.legendSlack}
        </span>
      </div>
      <p className="mt-2 text-caption leading-relaxed text-muted">
        {t.academic.charts.ganttCaption}
        {onSelect ? ` ${t.academic.charts.ganttSelectHint}` : ""}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Network diagram (SVG) — nodes layered by topological depth          */
/* ------------------------------------------------------------------ */

const NODE_W = 208;
const NODE_H = 104;
const H_GAP = 76;
const V_GAP = 30;

export function NetworkDiagram({ activities, unit }: { activities: readonly Activity[]; unit: string }) {
  const { t, formatNumber } = useLocale();
  const issues = useMemo(() => validateActivities(activities), [activities]);
  const cpm = useMemo(() => {
    if (issues.length > 0) return null;
    try {
      return computeCPM(activities);
    } catch {
      return null;
    }
  }, [activities, issues]);

  const layout = useMemo(() => {
    if (!cpm) return null;
    const byId = new Map(activities.map((a) => [a.id, a]));
    const layer = new Map<string, number>();
    for (const id of cpm.topologicalOrder) {
      const a = byId.get(id);
      if (!a) continue;
      layer.set(
        id,
        a.predecessors.length === 0
          ? 0
          : 1 + Math.max(...a.predecessors.map((p) => layer.get(p) ?? 0)),
      );
    }
    const layers: string[][] = [];
    for (const id of cpm.topologicalOrder) {
      const l = layer.get(id) ?? 0;
      if (!layers[l]) layers[l] = [];
      layers[l]?.push(id);
    }
    const pos = new Map<string, { x: number; y: number }>();
    layers.forEach((ids, l) => {
      ids.forEach((id, i) => {
        pos.set(id, { x: 16 + l * (NODE_W + H_GAP), y: 16 + i * (NODE_H + V_GAP) });
      });
    });
    const maxRows = Math.max(...layers.map((ids) => ids.length), 1);
    const width = 32 + layers.length * NODE_W + Math.max(0, layers.length - 1) * H_GAP;
    const height = 32 + maxRows * NODE_H + Math.max(0, maxRows - 1) * V_GAP;
    return { pos, layers, width, height, byId };
  }, [cpm, activities]);

  if (issues.length > 0 || !cpm || !layout) {
    return (
      <Callout tone="danger" title={t.academic.validation.networkUnavailableTitle}>
        {t.academic.validation.networkUnavailableBody}
      </Callout>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto" dir="ltr">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          width={layout.width}
          height={layout.height}
          role="img"
          aria-label={t.academic.charts.networkAria(formatNumber(cpm.projectDuration, 2), unit)}
          className="block"
        >
          <defs>
            <marker id="net-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#667085" />
            </marker>
            <marker id="net-arrow-crit" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#2855A6" />
            </marker>
          </defs>
          {/* Edges */}
          {activities.map((a) =>
            a.predecessors.map((p) => {
              const from = layout.pos.get(p);
              const to = layout.pos.get(a.id);
              if (!from || !to) return null;
              const x1 = from.x + NODE_W;
              const y1 = from.y + NODE_H / 2;
              const x2 = to.x;
              const y2 = to.y + NODE_H / 2;
              const criticalEdge =
                cpm.byId[p]?.critical && cpm.byId[a.id]?.critical && Math.abs((cpm.byId[a.id]?.es ?? 0) - (cpm.byId[p]?.ef ?? 0)) < 1e-9;
              return (
                <path
                  key={`${p}-${a.id}`}
                  d={`M ${x1} ${y1} C ${x1 + 36} ${y1}, ${x2 - 36} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke={criticalEdge ? "#2855A6" : "#667085"}
                  strokeWidth={criticalEdge ? 3 : 1.5}
                  markerEnd={criticalEdge ? "url(#net-arrow-crit)" : "url(#net-arrow)"}
                />
              );
            }),
          )}
          {/* Nodes */}
          {activities.map((a) => {
            const p = layout.pos.get(a.id);
            const r = cpm.byId[a.id];
            if (!p || !r) return null;
            const critical = r.critical;
            const fmt = (n: number) => formatNumber(n, Number.isInteger(n) ? 0 : 2);
            return (
              <g key={a.id}>
                {/* Critical nodes carry a double border plus an explicit text tag — not colour alone. */}
                {critical && (
                  <rect x={p.x - 3} y={p.y - 3} width={NODE_W + 6} height={NODE_H + 6} rx={8} fill="none" stroke="#1F4488" strokeWidth={1.5} />
                )}
                <rect
                  x={p.x}
                  y={p.y}
                  width={NODE_W}
                  height={NODE_H}
                  rx={6}
                  fill={critical ? "#2855A6" : "#FFFFFF"}
                  stroke={critical ? "#1F4488" : "#172033"}
                  strokeWidth={critical ? 2 : 1.5}
                />
                <text x={p.x + 12} y={p.y + 22} fontSize={14} fontWeight={700} fill={critical ? "#FFFFFF" : "#172033"}>
                  {a.id} · {fmt(a.duration)} {unit}
                </text>
                <text x={p.x + 12} y={p.y + 41} fontSize={12} fill={critical ? "#DBE5F5" : "#3D465C"}>
                  {a.name.length > 28 ? `${a.name.slice(0, 28)}…` : a.name}
                </text>
                <text x={p.x + 12} y={p.y + 60} fontSize={12} fill={critical ? "#DBE5F5" : "#667085"}>
                  ES {fmt(r.es)} · EF {fmt(r.ef)}
                </text>
                <text x={p.x + 12} y={p.y + 79} fontSize={12} fill={critical ? "#DBE5F5" : "#667085"}>
                  LS {fmt(r.ls)} · LF {fmt(r.lf)} · sl {fmt(r.slack)}
                </text>
                {critical && (
                  <text x={p.x + 12} y={p.y + 97} fontSize={11} fontWeight={700} fill="#FFFFFF">
                    {t.academic.common.critical.toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-5 w-8 rounded-sm border-2 border-primary-700 bg-primary" aria-hidden="true" />
          {t.academic.charts.legendCritical}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-5 w-8 rounded-sm border border-ink bg-surface" aria-hidden="true" />
          {t.academic.charts.legendNonCritical}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-0 w-8 border-t-[3px] border-primary" aria-hidden="true" />
          {t.academic.charts.legendCriticalEdge}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-0 w-8 border-t border-muted" aria-hidden="true" />
          {t.academic.charts.legendNonCriticalEdge}
        </span>
      </div>
      <p className="mt-2 text-caption leading-relaxed text-muted">
        {t.academic.charts.networkCaption(cpm.criticalPaths.length)}
      </p>
    </div>
  );
}
