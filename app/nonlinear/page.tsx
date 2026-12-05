"use client";
/**
 * Module 10 — Nonlinear cost analysis (Lecture 5).
 * C(x) = c0 + c1·x + c2·x² + c3·x³, x ≥ 0. Structured coefficients only —
 * user input is never evaluated as code. All answers come from the
 * nonlinear engine: analytical derivatives, the quadratic MC = Cm
 * solution, and the second-derivative test on PROFIT (π″ = −C″).
 */
import { useMemo, useState } from "react";
import {
  CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useStudy } from "@/lib/store";
import {
  breakEvenVolumes, evaluate, findOptimum, lossAt, minAVC,
  secondDerivativeCost, secondDerivativeProfit, validateNonlinear,
} from "@/lib/engines/nonlinear";
import { formatNumber } from "@/lib/types";
import {
  Button, Callout, Card, DataTable, Field, FormulaTrace, Kpi, NumberInput, PageHeader,
} from "@/components/ui";
import { LECTURE5_NONLINEAR } from "@/lib/data/classroom";

const fmt = (n: number, d = 2): string => formatNumber(n, d);
const fmtSigned = (n: number, d = 2): string => `${n < 0 ? "−" : ""}${formatNumber(Math.abs(n), d)}`;

export default function NonlinearPage() {
  const { study, setStudy } = useStudy();
  const nl = study.nonlinear;
  const coeffs = useMemo(
    () => ({ c0: nl.c0, c1: nl.c1, c2: nl.c2, c3: nl.c3 }),
    [nl.c0, nl.c1, nl.c2, nl.c3],
  );
  const [capacityOn, setCapacityOn] = useState(false);
  const [capacity, setCapacity] = useState(6);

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
      rows.push({ x, c: e.totalCost, vc: e.variableCost, mc: e.marginalCost, avc: e.averageVariableCost, atc: e.averageTotalCost === null ? "—" : fmt(e.averageTotalCost), r: e.revenue, pi: e.profit });
    }
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nl.c0, nl.c1, nl.c2, nl.c3, nl.price]);

  const optimumPoint = optimum.stationaryPoints.find((p) => p.classification === "maximum");
  const pi2 = optimumPoint ? secondDerivativeProfit(coeffs, optimumPoint.x) : null;
  const c2 = optimumPoint ? secondDerivativeCost(coeffs, optimumPoint.x) : null;

  return (
    <>
      <PageHeader
        eyebrow="Module 10 · Nonlinear Cost Analysis"
        title="Nonlinear Cost Analysis"
        description="Lecture 5: a cubic cost function, a market price, and the questions a firm actually asks — how much to produce, what the lowest survivable price is, and how much it loses if it produces at the wrong price. Edit any coefficient and every answer recomputes."
        actions={<Button onClick={loadLecture5}>Load Lecture 5 example</Button>}
      />

      {errors.length > 0 && (
        <div className="mb-5">
          <Callout tone="danger" title="Invalid inputs">
            <ul className="list-disc pl-5">
              {errors.map((e, i) => (
                <li key={i}>{e.message}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-5">
        <Card title="Cost function" subtitle="C(x) = c0 + c1·x + c2·x² + c3·x³ · Feasible domain x ≥ 0." className="lg:col-span-2">
          <div className="mb-4 rounded-md bg-navy-50 px-4 py-3 text-center text-[16px] font-semibold text-navy">
            C(x) = {fmtSigned(nl.c0, 0)} {nl.c1 >= 0 ? "+" : "−"} {fmt(Math.abs(nl.c1), 0)}x {nl.c2 >= 0 ? "+" : "−"} {fmt(Math.abs(nl.c2), 0)}x² {nl.c3 >= 0 ? "+" : "−"} {fmt(Math.abs(nl.c3), 0)}x³
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="c0 — fixed cost">
              <NumberInput value={nl.c0} step={1} onChange={(v) => update({ c0: v })} ariaLabel="Fixed cost c0" />
            </Field>
            <Field label="c1 — linear coefficient">
              <NumberInput value={nl.c1} step={1} onChange={(v) => update({ c1: v })} ariaLabel="Linear coefficient c1" />
            </Field>
            <Field label="c2 — quadratic coefficient">
              <NumberInput value={nl.c2} step={1} onChange={(v) => update({ c2: v })} ariaLabel="Quadratic coefficient c2" />
            </Field>
            <Field label="c3 — cubic coefficient">
              <NumberInput value={nl.c3} step={1} onChange={(v) => update({ c3: v })} ariaLabel="Cubic coefficient c3" />
            </Field>
            <Field label="Market price Cm (per unit)" hint="Marginal revenue = price in perfect competition.">
              <NumberInput value={nl.price} step={1} onChange={(v) => update({ price: v })} ariaLabel="Market price" />
            </Field>
            <div>
              <label className="mb-1 flex items-center gap-2 pt-6 text-[13px] font-semibold text-navy">
                <input type="checkbox" checked={capacityOn} onChange={(e) => setCapacityOn(e.target.checked)} className="h-4 w-4 accent-[#0E7C7B]" />
                Capacity limit (max x)
              </label>
              {capacityOn && (
                <NumberInput value={capacity} min={1} onChange={setCapacity} ariaLabel="Capacity limit" />
              )}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
            <Field label="Shutdown test price">
              <NumberInput value={nl.shutdownPrice} step={1} onChange={(v) => update({ shutdownPrice: v })} ariaLabel="Shutdown test price" />
            </Field>
            <Field label="Shutdown test volume x">
              <NumberInput value={nl.shutdownVolume} min={0} step={1} onChange={(v) => update({ shutdownVolume: v })} ariaLabel="Shutdown test volume" />
            </Field>
          </div>
        </Card>

        <Card title="Answers" subtitle="All values from the engine — nothing here is typed in by hand." className="lg:col-span-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Kpi
              label="Optimal volume x*"
              value={optimum.optimum ? fmt(optimum.optimum.x) : "No finite maximum"}
              sub={optimum.optimumKind === "interior" ? "Interior stationary point" : optimum.optimumKind === "boundary" ? "Boundary optimum" : "Unbounded — see note"}
              tone="teal"
            />
            <Kpi
              label="Maximum profit"
              value={optimum.optimum ? fmtSigned(optimum.optimum.profit) : "—"}
              sub={optimum.optimum ? `π(${fmt(optimum.optimum.x)})` : "No finite maximum exists"}
              tone="teal"
            />
            <Kpi
              label="Minimum AVC"
              value={avc.minAVC !== null ? fmt(avc.minAVC) : "—"}
              sub={avc.x !== null ? `at x = ${fmt(avc.x)}` : avc.reason}
              tone="navy"
            />
            <Kpi
              label="Minimum acceptable price"
              value={avc.minAVC !== null ? fmt(avc.minAVC) : "—"}
              sub="Below min AVC the firm shuts down in the short run"
              tone="navy"
            />
            <Kpi
              label={`Loss at price ${fmt(nl.shutdownPrice, 0)}, x = ${fmt(nl.shutdownVolume, 0)}`}
              value={fmtSigned(shutdownLoss)}
              sub={`Revenue ${fmt(shutdownEval.revenue)} − cost ${fmt(shutdownEval.totalCost)}`}
              tone={shutdownLoss < 0 ? "accent" : "green"}
            />
            <Kpi
              label="Break-even volumes"
              value={breakEvens.length > 0 ? breakEvens.map((b) => fmt(b)).join(" · ") : "None in [0, 100]"}
              sub={`Profit = 0 at Cm = ${fmt(nl.price, 0)}`}
              tone="navy"
            />
          </div>
          {optimum.unbounded && (
            <div className="mt-4">
              <Callout tone="warning" title="No finite maximum profit exists">
                {optimum.notes.map((n, i) => (
                  <p key={i}>{n}</p>
                ))}
                <p className="mt-1">Set a capacity limit to evaluate the maximum within a feasible range.</p>
              </Callout>
            </div>
          )}
          {optimum.notes.filter((n) => !optimum.unbounded).map((n, i) => (
            <p key={i} className="mt-3 text-[12px] leading-relaxed text-slate-custom">{n}</p>
          ))}
        </Card>
      </div>

      {/* Derivation */}
      <div className="mt-5">
        <Card title="Derivation — why x* is the optimum" subtitle="The second-derivative test is applied to profit, not to cost.">
          <div className="space-y-3 text-[13px] leading-relaxed text-navy">
            <p>
              Marginal cost is the derivative of the cost function: MC(x) = C′(x) = c1 + 2c2·x + 3c3·x²
              = {fmtSigned(nl.c1, 0)} {nl.c2 >= 0 ? "+" : "−"} {fmt(Math.abs(2 * nl.c2), 0)}x {nl.c3 >= 0 ? "+" : "−"} {fmt(Math.abs(3 * nl.c3), 0)}x².
              Profit is maximised where MC = Cm, i.e. 3c3·x² + 2c2·x + (c1 − Cm) = 0.
            </p>
            {optimum.stationaryPoints.map((p) => (
              <p key={p.x}>
                Stationary point x = {fmt(p.x)}: profit π = {fmtSigned(p.profit)}; π″(x) = {fmtSigned(p.secondDerivativeProfit)} {" "}
                {p.classification === "maximum" ? "(< 0 → local maximum)" : p.classification === "minimum" ? "(> 0 → local minimum)" : "(= 0 → inflection point)"}.
              </p>
            ))}
            {optimum.rejectedRoots.map((r) => (
              <p key={r}>Root x = {fmt(r)} is rejected: it lies outside the feasible domain x ≥ 0.</p>
            ))}
            {optimumPoint && pi2 !== null && c2 !== null && (
              <FormulaTrace
                formula="π″(x*) = −C″(x*) = −(2c2 + 6c3·x*)"
                substitution={`π″(${fmt(optimumPoint.x)}) = −(2×${fmt(nl.c2, 0)} + 6×${fmt(nl.c3, 0)}×${fmt(optimumPoint.x)}) = ${fmtSigned(pi2)}`}
                result={`${fmtSigned(pi2)} < 0 → x* = ${fmt(optimumPoint.x)} is a maximum, with profit ${fmtSigned(optimumPoint.profit)}`}
                note={`Note: the workbook's Nonlinear sheet labels C″(x*) = ${fmtSigned(c2)} as "π″" — that cell computes the second derivative of COST. The profit test needs π″ = −C″ (finding E-02). The engine reports both, correctly signed.`}
              />
            )}
            {avc.x !== null && (
              <p>
                Minimum AVC: AVC(x) = c1 + c2·x + c3·x², so AVC′(x) = c2 + 2c3·x = 0 at x = {fmt(avc.x)};
                AVC″ = 2c3 &gt; 0 confirms a minimum, and min AVC = {fmt(avc.minAVC ?? 0)} is the lowest price the firm can accept in the short run.
                Total cost at that volume: C({fmt(avc.x)}) = {fmt(evaluate(coeffs, nl.price, avc.x).totalCost)}.
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title="Total cost, revenue & profit" subtitle="π(x) = R(x) − C(x); the peak of the profit curve is x*.">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid stroke="#D5DEE6" strokeDasharray="3 3" />
                <XAxis dataKey="x" tick={{ fontSize: 12, fill: "#5B6B7A" }} label={{ value: "Volume x", position: "insideBottom", offset: -4, fontSize: 12, fill: "#5B6B7A" }} />
                <YAxis tick={{ fontSize: 12, fill: "#5B6B7A" }} />
                <Tooltip formatter={(value: unknown, name: unknown) => [fmt(Number(value)), String(name)]} />
                <Legend />
                <Line type="monotone" dataKey="totalCost" name="Total cost C(x)" stroke="#0F2A44" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="revenue" name="Revenue R(x)" stroke="#0E7C7B" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="profit" name="Profit π(x)" stroke="#C9A227" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Marginal & average costs" subtitle="MC crosses AVC at its minimum; the firm produces where MC = Cm.">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid stroke="#D5DEE6" strokeDasharray="3 3" />
                <XAxis dataKey="x" tick={{ fontSize: 12, fill: "#5B6B7A" }} label={{ value: "Volume x", position: "insideBottom", offset: -4, fontSize: 12, fill: "#5B6B7A" }} />
                <YAxis tick={{ fontSize: 12, fill: "#5B6B7A" }} />
                <Tooltip formatter={(value: unknown, name: unknown) => [fmt(Number(value)), String(name)]} />
                <Legend />
                <Line type="monotone" dataKey="mc" name="Marginal cost MC" stroke="#B3402E" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="avc" name="Average variable cost AVC" stroke="#0E7C7B" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="atc" name="Average total cost ATC" stroke="#0F2A44" strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Values table */}
      <div className="mt-5">
        <Card title="Function values" subtitle={`At market price Cm = ${fmt(nl.price, 0)}.`}>
          <DataTable
            headers={["x", "C(x)", "VC(x)", "MC(x)", "AVC(x)", "ATC(x)", "R(x)", "π(x)"]}
            rows={intTable.map((r) => [
              String(r.x),
              fmt(r.c),
              fmt(r.vc),
              fmt(r.mc),
              fmt(r.avc),
              r.atc,
              fmt(r.r),
              fmtSigned(r.pi),
            ])}
            caption="Classroom check (Lecture 5 example): x* = 3, maximum profit 8, min AVC 5 at x = 2, C(2) = 20, loss −10 at price 5 and x = 2, break-even volumes ≈ 1.48 and ≈ 4.14."
          />
        </Card>
      </div>
    </>
  );
}
