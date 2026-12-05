"use client";
/**
 * Shared Recharts chart components for the business modules (Overview,
 * Market, Financial, Scenarios). Pure renderers of engine output — no
 * arithmetic here. Design tokens only: navy #0F2A44, teal #0E7C7B,
 * accent #B3402E, gold #C9A227.
 */
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CashFlowMonth } from "@/lib/engines/finance";
import { formatEGP } from "@/lib/types";

function compactEgp(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `EGP ${(value / 1_000_000).toFixed(1)}m`;
  if (abs >= 1_000) return `EGP ${(value / 1_000).toFixed(0)}k`;
  return `EGP ${value.toFixed(0)}`;
}

const tooltipMoney = (value: number | string): string =>
  typeof value === "number" ? formatEGP(value) : String(value);

/** Monthly operating profit (bars) + cumulative cash (line) over 36 months. */
export function ProfitCashFlowChart({ months }: { months: CashFlowMonth[] }) {
  const data = months.map((m) => ({
    month: m.month,
    profit: Math.round(m.profit),
    cumulativeCash: Math.round(m.cumulativeCash),
  }));
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 8 }}>
          <CartesianGrid stroke="#d5dee6" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#5b6b7a" }}
            tickLine={false}
            axisLine={{ stroke: "#d5dee6" }}
            label={{ value: "Month", position: "insideBottomRight", offset: -2, fontSize: 12, fill: "#5b6b7a" }}
          />
          <YAxis
            tickFormatter={compactEgp}
            tick={{ fontSize: 12, fill: "#5b6b7a" }}
            tickLine={false}
            axisLine={false}
            width={92}
          />
          <Tooltip
            formatter={(value, name) => [
              tooltipMoney(value as number | string),
              name === "profit" ? "Monthly operating profit" : "Cumulative cash",
            ]}
            labelFormatter={(label) => `Month ${label}`}
            contentStyle={{ borderRadius: 8, borderColor: "#d5dee6", fontSize: 13 }}
          />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          <Bar dataKey="profit" name="Monthly operating profit" fill="#0e7c7b" radius={[2, 2, 0, 0]} isAnimationActive={false} />
          <Line
            type="monotone"
            dataKey="cumulativeCash"
            name="Cumulative cash (from −I₀)"
            stroke="#0f2a44"
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export interface ScenarioBarRow {
  name: string;
  y1Profit: number;
  totalProfit: number;
}

/** Year-1 vs 3-year operating profit per scenario (grouped bars). */
export function ScenarioProfitChart({ data }: { data: ScenarioBarRow[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 8 }}>
          <CartesianGrid stroke="#d5dee6" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: "#0f2a44", fontWeight: 600 }}
            tickLine={false}
            axisLine={{ stroke: "#d5dee6" }}
          />
          <YAxis
            tickFormatter={compactEgp}
            tick={{ fontSize: 12, fill: "#5b6b7a" }}
            tickLine={false}
            axisLine={false}
            width={92}
          />
          <Tooltip
            formatter={(value, name) => [
              tooltipMoney(value as number | string),
              name === "y1Profit" ? "Year-1 operating profit" : "3-year operating profit",
            ]}
            contentStyle={{ borderRadius: 8, borderColor: "#d5dee6", fontSize: 13 }}
          />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          <Bar dataKey="y1Profit" name="Year-1 operating profit" fill="#0e7c7b" radius={[3, 3, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="totalProfit" name="3-year operating profit" fill="#0f2a44" radius={[3, 3, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export interface SensitivityBarItem {
  label: string;
  /** Change in Year-1 profit (EGP) for the stated move. */
  delta: number;
}

/** Horizontal bar chart of Year-1 profit sensitivity (green/teal gains, accent losses). */
export function SensitivityChart({ items }: { items: SensitivityBarItem[] }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} layout="vertical" margin={{ top: 8, right: 16, bottom: 4, left: 8 }}>
          <CartesianGrid stroke="#d5dee6" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={compactEgp}
            tick={{ fontSize: 12, fill: "#5b6b7a" }}
            tickLine={false}
            axisLine={{ stroke: "#d5dee6" }}
          />
          <YAxis
            type="category"
            dataKey="label"
            tick={{ fontSize: 12, fill: "#0f2a44" }}
            tickLine={false}
            axisLine={false}
            width={132}
          />
          <Tooltip
            formatter={(value) => [tooltipMoney(value as number | string), "Change in Year-1 profit"]}
            contentStyle={{ borderRadius: 8, borderColor: "#d5dee6", fontSize: 13 }}
          />
          <Bar dataKey="delta" name="Change in Year-1 profit" radius={[0, 3, 3, 0]} isAnimationActive={false}>
            {items.map((item) => (
              <Cell key={item.label} fill={item.delta >= 0 ? "#0e7c7b" : "#b3402e"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
