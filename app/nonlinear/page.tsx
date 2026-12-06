"use client";
/**
 * Module 10 — Nonlinear cost analysis (Lecture 5).
 * C(x) = c0 + c1·x + c2·x² + c3·x³, x ≥ 0. Structured coefficients only —
 * user input is never evaluated as code. All answers come from the
 * nonlinear engine: analytical derivatives, the quadratic MC = Cm
 * solution, and the second-derivative test on PROFIT (π″ = −C″).
 *
 * Redesign: the cost function renders as real mathematics (<Formula> with
 * superscripts, always LTR); the optimum and the min-AVC point are marked
 * on the charts; the derivation is a short table of stationary points
 * plus one FormulaTrace for the E-02 correction (π″(3) = −10, not +10);
 * engine English notes are replaced by localised messages derived from
 * the coefficients; "Load Lecture 5 example" asks first.
 */
import { useMemo, useState } from "react";
import {
  CartesianGrid, Legend, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import {
  breakEvenVolumes, evaluate, findOptimum, lossAt, minAVC,
  secondDerivativeCost, secondDerivativeProfit, validateNonlinear,
} from "@/lib/engines/nonlinear";
import {
  Button, Callout, Card, DataTable, Field, Formula, FormulaTrace, Kpi, NumberInput, PageHeader,
} from "@/components/ui";
import { LECTURE5_NONLINEAR } from "@/lib/data/classroom";

/** Western digits for formulas: mathematics stays LTR with 0–9. */
const enNum = (n: number, d = 2): string =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const enSigned = (n: number, d = 2): string => `${n < 0 ? "−" : ""}${enNum(Math.abs(n), d)}`;

export default function NonlinearPage() {
  const { study, setStudy } = useStudy();
  const { t, formatNumber } = useLocale();
  const nl = study.nonlinear;
  const coeffs = useMemo(
    () => ({ c0: nl.c0, c1: nl.c1, c2: nl.c2, c3: nl.c3 }),
    [nl.c0, nl.c1, nl.c2, nl.c3],
  );
  const [capacityOn, setCapacityOn] = useState(false);
  const [capacity, setCapacity] = useState(6);
  const [confirmLoad, setConfirmLoad] = useState(false);

  const errors = useMemo(() => validateNonlinear(nl), [nl]);
  const optimum = useMemo(
    () => findOptimum(coeffs, nl.price, capacityOn ? capacity : null),
    [coeffs, nl.price, capacityOn, capacity],
  );
  const avc = useMemo(() => minAVC(coeffs), [coeffs]);
  const breakEvens = useMemo(() => breakEvenVolumes(coeffs, nl.price), [coeffs, nl.price]);
  const shutdownLoss = lossAt(coeffs, nl.shutdownPrice, nl.shutdownVolume);
  const shutdownEval = evaluate(coeffs, nl.shutdownPrice, nl.shutdownVolume);

  const update = (patch: Partial<typeof nl>): void => {
    setStudy((s) => ({ ...s, nonlinear: { ...s.nonlinear, ...patch } }));
  };
  const loadLecture5 = (): void => {
    setStudy((s) => ({ ...s, nonlinear: { ...LECTURE5_NONLINEAR } }));
    setConfirmLoad(false);
  };

  const chartData = useMemo(() => {
    const rows: { x: number; totalCost: number; revenue: number; profit: number; mc: number; avc: number; atc: number | null }[] = [];
    for (let i = 0; i <= 24; i++) {
      const x = i * 0.25;
      const e = evaluate(coeffs, nl.price, x);
      rows.push({ x, totalCost: e.totalCost, revenue: e.revenue, profit: e.profit, mc: e.marginalCost, avc: e.averageVariableCost, atc: e.averageTotalCost });
    }
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nl.c0, nl.c1, nl.c2, nl.c3, nl.price]);

  const intTable = useMemo(() => {
    const rows: { x: number; c: number; vc: number; mc: number; avc: number; atc: string; r: number; pi: number }[] = [];
    for (let x = 0; x <= 6; x++) {
      const e = evaluate(coeffs, nl.price, x);
      rows.push({ x, c: e.totalCost, vc: e.variableCost, mc: e.marginalCost, avc: e.averageVariableCost, atc: e.averageTotalCost === null ? "—" : formatNumber(e.averageTotalCost, 2), r: e.revenue, pi: e.profit });
    }
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nl.c0, nl.c1, nl.c2, nl.c3, nl.price]);

  const optimumPoint = optimum.stationaryPoints.find((p) => p.classification === "maximum");
  const pi2 = optimumPoint ? secondDerivativeProfit(coeffs, optimumPoint.x) : null;
  const c2 = optimumPoint ? secondDerivativeCost(coeffs, optimumPoint.x) : null;

  /** Localised "unbounded" explanation, derived from the coefficients
   *  (the engine's English notes are never rendered). */
  const unboundedKey =
    coeffs.c3 < 0 ? "neg" : coeffs.c3 === 0 && coeffs.c2 < 0 ? "quad" : coeffs.c3 === 0 && coeffs.c2 === 0 && nl.price - coeffs.c1 > 0 ? "lin" : null;
  const avcStationaryX = coeffs.c3 !== 0 ? -coeffs.c2 / (2 * coeffs.c3) : null;
  const noMinAvcReason =
    avc.x !== null
      ? null
      : coeffs.c3 === 0
        ? t.academic.nonlinear.noMinAvcLinear
        : avcStationaryX !== null && avcStationaryX < 0
          ? t.academic.nonlinear.noMinAvcNegative(enNum(avcStationaryX))
          : t.academic.nonlinear.noMinAvcMaximum;

  const n = t.academic.nonlinear;
  const fmt = (v: number, d = 2): string => formatNumber(v, d);

  const costFormula = (
    <Formula>
      C(x) = {enSigned(nl.c0, 0)} {nl.c1 >= 0 ? "+" : "−"} {enNum(Math.abs(nl.c1), 0)}x{" "}
      {nl.c2 >= 0 ? "+" : "−"} {enNum(Math.abs(nl.c2), 0)}x<sup>2</sup>{" "}
      {nl.c3 >= 0 ? "+" : "−"} {enNum(Math.abs(nl.c3), 0)}x<sup>3</sup>
    </Formula>
  );

  return (
    <>
      <PageHeader
        eyebrow={n.eyebrow}
        title={n.title}
        description={n.description}
        actions={
          confirmLoad ? (
            <span className="flex gap-1.5">
              <Button variant="danger" onClick={loadLecture5}>{n.loadLecture5Confirm}</Button>
              <Button variant="ghost" onClick={() => setConfirmLoad(false)}>{t.academic.common.cancel}</Button>
            </span>
          ) : (
            <Button onClick={() => setConfirmLoad(true)}>{n.loadLecture5}</Button>
          )
        }
      />
      {confirmLoad && (
        <div className="mb-5">
          <Callout tone="warning" title={n.loadLecture5Confirm}><p>{n.loadLecture5ConfirmBody}</p></Callout>
        </div>
      )}

      {errors.length > 0 && (
        <div className="mb-5">
          <Callout tone="danger" title={t.academic.common.invalidInputs}>
            <ul className="list-disc ps-5">
              {errors.map((e, i) => (
                <li key={i}>
                  {e.message.includes("cannot be negative")
                    ? t.academic.validation.fieldNegative(e.field)
                    : t.academic.validation.fieldFinite(e.field)}
                </li>
              ))}
            </ul>
          </Callout>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-5">
        <Card title={n.costTitle} subtitle={n.costSub} className="lg:col-span-2">
          <div className="mb-4 rounded-md bg-primary-50 px-4 py-3 text-center text-[16px] font-semibold text-ink">
            {costFormula}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={n.fields.c0}>
              <NumberInput value={nl.c0} step={1} onChange={(v) => update({ c0: v })} ariaLabel={n.fields.c0} />
            </Field>
            <Field label={n.fields.c1}>
              <NumberInput value={nl.c1} step={1} onChange={(v) => update({ c1: v })} ariaLabel={n.fields.c1} />
            </Field>
            <Field label={n.fields.c2}>
              <NumberInput value={nl.c2} step={1} onChange={(v) => update({ c2: v })} ariaLabel={n.fields.c2} />
            </Field>
            <Field label={n.fields.c3}>
              <NumberInput value={nl.c3} step={1} onChange={(v) => update({ c3: v })} ariaLabel={n.fields.c3} />
            </Field>
            <Field label={n.fields.price} hint={n.fields.priceHint}>
              <NumberInput value={nl.price} step={1} onChange={(v) => update({ price: v })} ariaLabel={n.fields.price} />
            </Field>
            <div>
              <span className="mb-1 block text-label text-ink-soft">{n.fields.capacity}</span>
              <label className="flex items-center gap-2 text-body font-semibold text-ink">
                <input type="checkbox" checked={capacityOn} onChange={(e) => setCapacityOn(e.target.checked)} className="h-4 w-4 accent-primary" />
                {n.fields.capacity}
              </label>
              {capacityOn && (
                <div className="mt-2">
                  <NumberInput value={capacity} min={1} onChange={setCapacity} ariaLabel={n.fields.capacity} />
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
            <Field label={n.fields.shutdownPrice}>
              <NumberInput value={nl.shutdownPrice} step={1} onChange={(v) => update({ shutdownPrice: v })} ariaLabel={n.fields.shutdownPrice} />
            </Field>
            <Field label={n.fields.shutdownVolume}>
              <NumberInput value={nl.shutdownVolume} min={0} step={1} onChange={(v) => update({ shutdownVolume: v })} ariaLabel={n.fields.shutdownVolume} />
            </Field>
          </div>
        </Card>

        <Card title={n.answersTitle} subtitle={n.answersSub} className="lg:col-span-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Kpi
              label={n.optimumLabel}
              value={optimum.optimum ? fmt(optimum.optimum.x) : n.optimumNone}
              sub={optimum.optimumKind === "interior" ? n.optimumInterior : optimum.optimumKind === "boundary" ? n.optimumBoundary : n.optimumNoneSub}
              tone="teal"
            />
            <Kpi
              label={n.maxProfitLabel}
              value={optimum.optimum ? enSigned(optimum.optimum.profit) : "—"}
              sub={optimum.optimum ? n.maxProfitSub(fmt(optimum.optimum.x)) : n.maxProfitNoneSub}
              tone="teal"
            />
            <Kpi
              label={n.minAvcLabel}
              value={avc.minAVC !== null ? fmt(avc.minAVC) : "—"}
              sub={avc.x !== null ? n.minAvcSub(fmt(avc.x)) : (noMinAvcReason ?? "")}
              tone="navy"
            />
            <Kpi
              label={n.minPriceLabel}
              value={avc.minAVC !== null ? fmt(avc.minAVC) : "—"}
              sub={n.minPriceSub}
              tone="navy"
            />
            <Kpi
              label={n.lossLabel(fmt(nl.shutdownPrice, 0), fmt(nl.shutdownVolume, 0))}
              value={enSigned(shutdownLoss)}
              sub={n.lossSub(fmt(shutdownEval.revenue), fmt(shutdownEval.totalCost))}
              tone={shutdownLoss < 0 ? "accent" : "green"}
            />
            <Kpi
              label={n.breakEvenLabel}
              value={breakEvens.length > 0 ? breakEvens.map((b) => fmt(b)).join(" · ") : n.breakEvenNone}
              sub={n.breakEvenSub(fmt(nl.price, 0))}
              tone="navy"
            />
          </div>
          {optimum.unbounded && (
            <div className="mt-4">
              <Callout tone="warning" title={n.unboundedTitle}>
                <p>
                  {unboundedKey === "neg"
                    ? n.unboundedC3Negative
                    : unboundedKey === "quad"
                      ? n.unboundedQuadratic
                      : n.unboundedLinear}
                </p>
                <p className="mt-1">{n.unboundedCapacityHint}</p>
              </Callout>
            </div>
          )}
          {capacityOn && unboundedKey !== null && !optimum.unbounded && (
            <p className="mt-3 text-caption leading-relaxed text-muted">{n.capacityNote(fmt(capacity, 0))}</p>
          )}
          {avc.x === null && noMinAvcReason && (
            <p className="mt-3 text-caption leading-relaxed text-muted">{noMinAvcReason}</p>
          )}
        </Card>
      </div>

      {/* Derivation */}
      <div className="mt-5">
        <Card title={n.derivationTitle} subtitle={n.derivationSub}>
          <div className="space-y-3 text-body leading-relaxed text-ink">
            <p>{n.mcIntro}</p>
            <p>
              <Formula>
                MC(x) = {enSigned(nl.c1, 0)} {nl.c2 >= 0 ? "+" : "−"} {enNum(Math.abs(2 * nl.c2), 0)}x{" "}
                {nl.c3 >= 0 ? "+" : "−"} {enNum(Math.abs(3 * nl.c3), 0)}x<sup>2</sup>; MC = Cm ⟺{" "}
                {enNum(3 * nl.c3, 0)}x<sup>2</sup> + {enNum(2 * nl.c2, 0)}x + ({enSigned(nl.c1 - nl.price, 0)}) = 0
              </Formula>
            </p>
            <ul className="list-disc space-y-1 ps-5">
              {optimum.stationaryPoints.map((p) => (
                <li key={p.x}>
                  <Formula>
                    {n.stationaryLine(
                      enNum(p.x),
                      enSigned(p.profit),
                      enSigned(p.secondDerivativeProfit),
                      p.classification === "maximum"
                        ? "π″ < 0"
                        : p.classification === "minimum"
                          ? "π″ > 0"
                          : "π″ = 0",
                    )}
                  </Formula>{" "}
                  <span className="text-muted">
                    {p.classification === "maximum"
                      ? n.stationaryMaximum
                      : p.classification === "minimum"
                        ? n.stationaryMinimum
                        : n.stationaryInflection}
                  </span>
                </li>
              ))}
              {optimum.rejectedRoots.map((r) => (
                <li key={r}>
                  <Formula>{n.rejectedRoot(enNum(r))}</Formula>
                </li>
              ))}
            </ul>
            {optimumPoint && pi2 !== null && c2 !== null && (
              <FormulaTrace
                formula="π″(x*) = −C″(x*) = −(2c2 + 6c3·x*)"
                substitution={`π″(${enNum(optimumPoint.x)}) = −(2×${enNum(nl.c2, 0)} + 6×${enNum(nl.c3, 0)}×${enNum(optimumPoint.x)}) = ${enSigned(pi2)}`}
                result={`${enSigned(pi2)} < 0 → x* = ${enNum(optimumPoint.x)} is a maximum, with profit ${enSigned(optimumPoint.profit)}`}
                note={n.e02Note(enSigned(c2))}
              />
            )}
            {avc.x !== null && (
              <p>
                {n.minAvcDerivation(fmt(avc.x), fmt(avc.minAVC ?? 0), fmt(evaluate(coeffs, nl.price, avc.x).totalCost))}
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title={n.costChartTitle} subtitle={n.costChartSub}>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" />
                <XAxis dataKey="x" type="number" domain={[0, 6]} ticks={[0, 1, 2, 3, 4, 5, 6]} tick={{ fontSize: 12, fill: "#667085" }} label={{ value: n.xLabel, position: "insideBottom", offset: -4, fontSize: 12, fill: "#667085" }} />
                <YAxis width={90} tick={{ fontSize: 12, fill: "#667085" }} label={{ value: n.yLabelCost, angle: -90, position: "insideLeft", fontSize: 12, fill: "#667085" }} />
                <Tooltip formatter={(value: unknown, name: unknown) => [fmt(Number(value)), String(name)]} />
                <Legend />
                <Line type="monotone" dataKey="totalCost" name={n.seriesTotalCost} stroke="#172033" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="revenue" name={n.seriesRevenue} stroke="#1F7A4D" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="profit" name={n.seriesProfit} stroke="#2855A6" strokeWidth={2.5} dot={false} isAnimationActive={false} />
                {optimum.optimum && (
                  <ReferenceDot
                    x={optimum.optimum.x}
                    y={optimum.optimum.profit}
                    r={5}
                    fill="#2855A6"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    label={{ value: n.optimumMarker(enNum(optimum.optimum.x), enSigned(optimum.optimum.profit)), position: "top", fontSize: 12, fill: "#2855A6" }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title={n.mcChartTitle} subtitle={n.mcChartSub}>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" />
                <XAxis dataKey="x" type="number" domain={[0, 6]} ticks={[0, 1, 2, 3, 4, 5, 6]} tick={{ fontSize: 12, fill: "#667085" }} label={{ value: n.xLabel, position: "insideBottom", offset: -4, fontSize: 12, fill: "#667085" }} />
                <YAxis width={90} tick={{ fontSize: 12, fill: "#667085" }} label={{ value: n.yLabelCost, angle: -90, position: "insideLeft", fontSize: 12, fill: "#667085" }} />
                <Tooltip formatter={(value: unknown, name: unknown) => [fmt(Number(value)), String(name)]} />
                <Legend />
                <Line type="monotone" dataKey="mc" name={n.seriesMc} stroke="#B3402E" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="avc" name={n.seriesAvc} stroke="#1F7A4D" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="atc" name={n.seriesAtc} stroke="#172033" strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
                {avc.x !== null && avc.minAVC !== null && (
                  <ReferenceLine
                    x={avc.x}
                    stroke="#1F7A4D"
                    strokeDasharray="4 3"
                    label={{ value: n.minAvcMarker(enNum(avc.x), enNum(avc.minAVC)), position: "insideTopRight", fontSize: 12, fill: "#1F7A4D" }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Values table */}
      <div className="mt-5">
        <Card title={n.valuesTitle} subtitle={n.valuesSub(fmt(nl.price, 0))}>
          <DataTable
            headers={n.valuesHeaders}
            rows={intTable.map((r) => {
              const isOpt = optimum.optimum !== null && Math.abs(r.x - optimum.optimum.x) < 1e-9;
              const cell = (v: string) => (isOpt ? <strong key={v}>{v}</strong> : v);
              return [
                isOpt ? <strong key="x">{String(r.x)} · {n.optimumRowLabel}</strong> : String(r.x),
                cell(fmt(r.c)),
                cell(fmt(r.vc)),
                cell(fmt(r.mc)),
                cell(fmt(r.avc)),
                cell(r.atc),
                cell(fmt(r.r)),
                cell(enSigned(r.pi)),
              ];
            })}
            caption={n.valuesCaption}
          />
        </Card>
      </div>
    </>
  );
}
