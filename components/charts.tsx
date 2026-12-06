"use client";
/**
 * Shared Recharts chart components for the business modules (Overview,
 * Market, Financial, Scenarios). Pure renderers of engine output — no
 * arithmetic here. Quiet Precision tokens only (#2855A6 primary,
 * #172033 ink, #667085 muted, #E5E7EB border, restrained green/red
 * semantics). All titles/axes/legends/tooltips are localised via
 * useLocale(); numerical axes are NEVER mirrored and data order never
 * changes between locales — only the strings change.
 */
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CashFlowMonth } from "@/lib/engines/finance";
import { useLocale } from "@/lib/i18n";

const GRID = "#e5e7eb";
const TICK = "#667085";
const AXIS = "#e5e7eb";
const PRIMARY = "#2855a6";
const TEAL = "#0e7c7b";
const DANGER = "#b3402e";

/** Compact axis labels: EGP 7.5m / EGP 110k style, locale-aware. */
function useCompactEgp() {
  const { locale, formatNumber } = useLocale();
  return (value: number): string => {
    const abs = Math.abs(value);
    const cur = locale === "ar" ? "ج.م." : "EGP";
    if (abs >= 1_000_000) return `${cur} ${formatNumber(value / 1_000_000, 1)}m`;
    if (abs >= 1_000) return `${cur} ${formatNumber(value / 1_000, 0)}k`;
    return `${cur} ${formatNumber(value, 0)}`;
  };
}

function tooltipStyle(): React.CSSProperties {
  return { borderRadius: 6, borderColor: "#e5e7eb", fontSize: 13 };
}

/**
 * Monthly operating profit (bars, RIGHT axis) + cumulative cash (line,
 * LEFT axis) over 36 months. The two series differ by ~70× in scale, so
 * sharing one axis made the bars ~1.5% of chart height and invisible
 * (audit finding 5). Payback — the point of the chart — is marked with
 * a vertical reference line when it falls inside the horizon.
 */
export function ProfitCashFlowChart({
  months,
  payback,
}: {
  months: CashFlowMonth[];
  payback: number | null;
}) {
  const { t, formatCurrencyEGP } = useLocale();
  const compactEgp = useCompactEgp();
  const data = months.map((m) => ({
    month: m.month,
    profit: Math.round(m.profit),
    cumulativeCash: Math.round(m.cumulativeCash),
  }));
  const paybackMonth = payback !== null ? Math.ceil(payback) : null;
  return (
    <div className="h-80 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 8 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: TICK }}
            tickLine={false}
            axisLine={{ stroke: AXIS }}
            label={{ value: t.business.charts.month, position: "insideBottom", offset: -2, fontSize: 12, fill: TICK }}
          />
          <YAxis
            yAxisId="cash"
            orientation="left"
            tickFormatter={compactEgp}
            tick={{ fontSize: 12, fill: TICK }}
            tickLine={false}
            axisLine={false}
            width={92}
          />
          <YAxis
            yAxisId="profit"
            orientation="right"
            tickFormatter={compactEgp}
            tick={{ fontSize: 12, fill: TICK }}
            tickLine={false}
            axisLine={false}
            width={92}
          />
          <Tooltip
            formatter={(value, name) => [
              typeof value === "number" ? formatCurrencyEGP(value) : String(value),
              name === "profit" ? t.business.charts.monthlyProfit : t.business.charts.cumulativeCash,
            ]}
            labelFormatter={(label) => t.business.charts.monthLabel(Number(label))}
            contentStyle={tooltipStyle()}
          />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          <Bar
            yAxisId="profit"
            dataKey="profit"
            name={t.business.charts.monthlyProfit}
            fill={TEAL}
            radius={[2, 2, 0, 0]}
            isAnimationActive={false}
          />
          <Line
            yAxisId="cash"
            type="monotone"
            dataKey="cumulativeCash"
            name={t.business.charts.cumulativeCash}
            stroke={PRIMARY}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          {paybackMonth !== null && paybackMonth >= 1 && paybackMonth <= 36 && (
            <ReferenceLine
              yAxisId="cash"
              x={paybackMonth}
              stroke={DANGER}
              strokeDasharray="4 3"
              label={{
                value: t.business.charts.paybackMonth(paybackMonth),
                position: "insideTop",
                fontSize: 12,
                fill: DANGER,
              }}
            />
          )}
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

/**
 * Year-1 vs 3-year operating profit per scenario. The two series answer
 * different questions and differ ~7× in scale, so they are plotted as
 * TWO charts with separate axes (audit finding: Year-1 bars were
 * dwarfed by 3-year bars on a shared axis), not one grouped chart.
 */
export function ScenarioProfitChart({ data }: { data: ScenarioBarRow[] }) {
  const { t, formatCurrencyEGP } = useLocale();
  const compactEgp = useCompactEgp();
  const chart = (
    key: "y1Profit" | "totalProfit",
    title: string,
    fill: string,
  ) => (
    <div>
      <p className="mb-1 text-subsection text-ink">{title}</p>
      <div className="h-64 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 8 }}>
            <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: "#172033", fontWeight: 600 }}
              tickLine={false}
              axisLine={{ stroke: AXIS }}
            />
            <YAxis
              tickFormatter={compactEgp}
              tick={{ fontSize: 12, fill: TICK }}
              tickLine={false}
              axisLine={false}
              width={92}
            />
            <Tooltip
              formatter={(value) => [
                typeof value === "number" ? formatCurrencyEGP(value) : String(value),
                title,
              ]}
              contentStyle={tooltipStyle()}
            />
            <Bar dataKey={key} name={title} fill={fill} radius={[3, 3, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {chart("y1Profit", t.business.charts.y1ChartTitle, TEAL)}
      {chart("totalProfit", t.business.charts.totalChartTitle, PRIMARY)}
    </div>
  );
}

export interface SensitivityBarItem {
  label: string;
  /** Change in Year-1 profit (EGP) for the stated move. */
  delta: number;
}

/** Horizontal bar chart of Year-1 profit sensitivity (teal gains, red losses). */
export function SensitivityChart({ items }: { items: SensitivityBarItem[] }) {
  const { t, formatCurrencyEGP } = useLocale();
  const compactEgp = useCompactEgp();
  return (
    <div className="h-80 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} layout="vertical" margin={{ top: 8, right: 16, bottom: 4, left: 8 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={compactEgp}
            tick={{ fontSize: 12, fill: TICK }}
            tickLine={false}
            axisLine={{ stroke: AXIS }}
          />
          <YAxis
            type="category"
            dataKey="label"
            tick={{ fontSize: 12, fill: "#172033" }}
            tickLine={false}
            axisLine={false}
            width={150}
          />
          <Tooltip
            formatter={(value) => [
              typeof value === "number" ? formatCurrencyEGP(value) : String(value),
              t.business.charts.changeY1,
            ]}
            contentStyle={tooltipStyle()}
          />
          <Bar dataKey="delta" name={t.business.charts.changeY1} radius={[0, 3, 3, 0]} isAnimationActive={false}>
            {items.map((item) => (
              <Cell key={item.label} fill={item.delta >= 0 ? TEAL : DANGER} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
