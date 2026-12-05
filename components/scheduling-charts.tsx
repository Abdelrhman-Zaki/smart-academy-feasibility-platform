"use client";
/**
 * Shared scheduling visuals — generated from computeCPM output only.
 * Gantt bars and network nodes are never hand-drawn: every position comes
 * from the engine's ES/EF/LS/LF and topological order, so editing a
 * dependency in the Studio updates every diagram consistently.
 */
import { useMemo } from "react";
import type { Activity } from "@/lib/types";
import { computeCPM, validateActivities } from "@/lib/engines/scheduling";
import { formatNumber } from "@/lib/types";
import { Callout, DataTable } from "./ui";

/* ------------------------------------------------------------------ */
/* CPM results table + critical paths                                  */
/* ------------------------------------------------------------------ */

export function CPMTable({ activities, unit }: { activities: readonly Activity[]; unit: string }) {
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
      <Callout tone="danger" title="This activity set is not a valid schedule">
        <ul className="list-disc pl-5">
          {issues.map((i, idx) => (
            <li key={idx}>{i.message}</li>
          ))}
        </ul>
      </Callout>
    );
  }
  if (!cpm) {
    return <Callout tone="danger" title="Schedule could not be computed">The activity set failed validation. Fix the issues above and try again.</Callout>;
  }
  const byId = new Map(activities.map((a) => [a.id, a]));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <span className="rounded-md bg-navy px-3 py-1.5 text-[13px] font-semibold text-white">
          Project duration: {formatNumber(cpm.projectDuration, 2)} {unit}
        </span>
        {cpm.criticalPaths.map((p, i) => (
          <span key={i} className="rounded-md bg-teal-100 px-3 py-1.5 text-[13px] font-semibold text-teal-700">
            Critical path {cpm.criticalPaths.length > 1 ? `${i + 1}: ` : ": "}{p.join(" – ")}
          </span>
        ))}
      </div>
      <DataTable
        headers={["Activity", "Name", "Dur.", "ES", "EF", "LS", "LF", "Slack", "Critical"]}
        rows={cpm.results.map((r) => {
          const a = byId.get(r.id);
          return [
            r.id,
            a?.name ?? "",
            formatNumber(a?.duration ?? 0, 2),
            formatNumber(r.es, 2),
            formatNumber(r.ef, 2),
            formatNumber(r.ls, 2),
            formatNumber(r.lf, 2),
            formatNumber(r.slack, 2),
            r.critical ? "Yes" : "No",
          ];
        })}
        caption={`Forward pass ES = max predecessor EF (0 for starts); backward pass LF = min successor LS (project duration for terminals). Slack = LS − ES. Unit: ${unit}.`}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gantt chart (SVG)                                                   */
/* ------------------------------------------------------------------ */

const GANTT_ROW_H = 36;
const GANTT_LABEL_W = 190;
const GANTT_PX_PER_DAY = 12;
const GANTT_AXIS_H = 26;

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
      <Callout tone="danger" title="Gantt chart unavailable">
        Fix the activity-set validation errors in the Scheduling Studio first.
      </Callout>
    );
  }

  const ordered = cpm.topologicalOrder;
  const byId = new Map(activities.map((a) => [a.id, a]));
  const duration = cpm.projectDuration;
  const width = GANTT_LABEL_W + Math.ceil(duration * GANTT_PX_PER_DAY) + 48;
  const height = GANTT_AXIS_H + ordered.length * GANTT_ROW_H + 8;
  const x = (t: number): number => GANTT_LABEL_W + t * GANTT_PX_PER_DAY;
  const tickStep = duration > 100 ? 10 : duration > 50 ? 5 : 2;
  const ticks: number[] = [];
  for (let t = 0; t <= duration; t += tickStep) ticks.push(t);
  if (ticks[ticks.length - 1] !== duration) ticks.push(duration);

  return (
    <div className="overflow-x-auto">
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`Gantt chart, project duration ${formatNumber(duration, 2)} ${unit}`}
        className="block"
      >
        <defs>
          <marker id="gantt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#5B6B7A" />
          </marker>
        </defs>
        {/* Time axis */}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} y1={GANTT_AXIS_H - 6} x2={x(t)} y2={height - 4} stroke="#E8EEF2" strokeWidth={1} />
            <text x={x(t)} y={GANTT_AXIS_H - 10} fontSize={11} fill="#5B6B7A" textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        <text x={GANTT_LABEL_W - 8} y={GANTT_AXIS_H - 10} fontSize={11} fontWeight={600} fill="#0F2A44" textAnchor="end">
          {unit}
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
            return (
              <path
                key={`${p}-${id}`}
                d={`M ${x1} ${y1} L ${mid} ${y1} L ${mid} ${y2} L ${x2} ${y2}`}
                fill="none"
                stroke="#5B6B7A"
                strokeWidth={1}
                markerEnd="url(#gantt-arrow)"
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
          return (
            <g
              key={id}
              onClick={onSelect ? () => onSelect(id) : undefined}
              style={onSelect ? { cursor: "pointer" } : undefined}
            >
              {row % 2 === 1 && <rect x={0} y={y} width={width} height={GANTT_ROW_H} fill="#F2F5F7" />}
              <text x={8} y={cy - 1} fontSize={12} fontWeight={600} fill="#0F2A44">
                {a.id} — {a.name.length > 24 ? `${a.name.slice(0, 24)}…` : a.name}
              </text>
              <text x={8} y={cy + 13} fontSize={10} fill="#5B6B7A">
                {formatNumber(a.duration, 2)} {unit} · ES {formatNumber(r.es, 2)}
              </text>
              {/* Slack extension (EF → LF) */}
              {r.slack > 0 && (
                <rect
                  x={x(r.ef)}
                  y={cy - 7}
                  width={Math.max(2, r.slack * GANTT_PX_PER_DAY)}
                  height={14}
                  fill="#FFFFFF"
                  stroke="#8AA0B4"
                  strokeDasharray="3 2"
                  rx={2}
                />
              )}
              {/* Activity bar */}
              <rect
                x={x(r.es)}
                y={cy - 8}
                width={Math.max(3, a.duration * GANTT_PX_PER_DAY)}
                height={16}
                rx={3}
                fill={r.critical ? "#0E7C7B" : "#E8EEF2"}
                stroke={r.critical ? "#0E7C7B" : "#0F2A44"}
                strokeWidth={isSelected ? 2.5 : 1}
              />
              <text
                x={x(r.es) + Math.max(3, a.duration * GANTT_PX_PER_DAY) + 6}
                y={cy + 4}
                fontSize={11}
                fill="#5B6B7A"
              >
                {formatNumber(a.duration, 2)}
                {r.slack > 0 ? ` (+${formatNumber(r.slack, 2)} slack)` : ""}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-[12px] text-slate-custom">
        Teal bars are critical (slack 0). Dashed extensions show slack — the activity can slip that far without delaying the project.
        {onSelect ? " Click a row for details." : ""}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Network diagram (SVG) — nodes layered by topological depth          */
/* ------------------------------------------------------------------ */

const NODE_W = 148;
const NODE_H = 58;
const H_GAP = 56;
const V_GAP = 20;

export function NetworkDiagram({ activities, unit }: { activities: readonly Activity[]; unit: string }) {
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
        pos.set(id, { x: 12 + l * (NODE_W + H_GAP), y: 12 + i * (NODE_H + V_GAP) });
      });
    });
    const maxRows = Math.max(...layers.map((ids) => ids.length), 1);
    const width = 24 + layers.length * NODE_W + Math.max(0, layers.length - 1) * H_GAP;
    const height = 24 + maxRows * NODE_H + Math.max(0, maxRows - 1) * V_GAP;
    return { pos, layers, width, height, byId };
  }, [cpm, activities]);

  if (issues.length > 0 || !cpm || !layout) {
    return (
      <Callout tone="danger" title="Network diagram unavailable">
        Fix the activity-set validation errors in the Scheduling Studio first.
      </Callout>
    );
  }

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-label={`Network diagram, project duration ${formatNumber(cpm.projectDuration, 2)} ${unit}`}
        className="block h-auto w-full"
        style={{ minWidth: 720 }}
      >
        <defs>
          <marker id="net-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#5B6B7A" />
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
                d={`M ${x1} ${y1} C ${x1 + 28} ${y1}, ${x2 - 28} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={criticalEdge ? "#0E7C7B" : "#8AA0B4"}
                strokeWidth={criticalEdge ? 2.5 : 1.5}
                markerEnd="url(#net-arrow)"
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
          // Trim ".00" so ES/EF/slack always fit inside the node.
          const fmt = (n: number) => formatNumber(n, Number.isInteger(n) ? 0 : 2);
          return (
            <g key={a.id}>
              <rect
                x={p.x}
                y={p.y}
                width={NODE_W}
                height={NODE_H}
                rx={6}
                fill={critical ? "#0E7C7B" : "#FFFFFF"}
                stroke={critical ? "#0E7C7B" : "#0F2A44"}
                strokeWidth={critical ? 2 : 1.5}
              />
              <text x={p.x + 10} y={p.y + 20} fontSize={13} fontWeight={700} fill={critical ? "#FFFFFF" : "#0F2A44"}>
                {a.id} · {fmt(a.duration)} {unit}
              </text>
              <text x={p.x + 10} y={p.y + 37} fontSize={11} fill={critical ? "#EAF3F3" : "#5B6B7A"}>
                {a.name.length > 22 ? `${a.name.slice(0, 22)}…` : a.name}
              </text>
              <text x={p.x + 10} y={p.y + 51} fontSize={10} fill={critical ? "#EAF3F3" : "#5B6B7A"}>
                ES {fmt(r.es)} · EF {fmt(r.ef)} · sl {fmt(r.slack)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-[12px] text-slate-custom">
        Nodes are layered by topological depth. Teal nodes and teal arrows are the critical path
        {cpm.criticalPaths.length > 1 ? `s (${cpm.criticalPaths.length} critical paths)` : ""}. Each node shows duration, ES, EF and slack.
      </p>
    </div>
  );
}
