"use client";
/**
 * Module 6 — Location & cost analysis.
 * Three separate use cases, kept apart: (a) the optional physical-centre
 * comparison for the business (EGP); (b) the Lecture 6 classroom
 * site-selection exercise in its original units (USD, m³, km); (c) the
 * Lecture 6 taxi operating-cost example (LE), with the board's arithmetic
 * discrepancies shown next to the corrected recomputation.
 */
import { useMemo, useState } from "react";
import {
  CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { ClassroomSite, LocationSite, TaxiInputs } from "@/lib/types";
import { useStudy } from "@/lib/store";
import {
  businessCrossover, businessSiteTotals, classroomCrossover, classroomSiteTotals,
  compareBusinessSites, compareClassroomSites, taxiAnalysis,
  validateBusinessSite, validateClassroomSite, validateTaxiInputs,
} from "@/lib/engines/location";
import { formatEGP, formatNumber } from "@/lib/types";
import {
  Badge, Button, Callout, Card, DataTable, Field, Kpi, NumberInput, PageHeader, TextInput,
} from "@/components/ui";
import { LECTURE6_SITES } from "@/lib/data/baseline";

const usd = (n: number, d = 0): string => `$${formatNumber(n, d)}`;
const le = (n: number, d = 0): string => `${formatNumber(n, d)} LE`;

export default function LocationPage() {
  const { study, setStudy } = useStudy();
  const [deleteSiteId, setDeleteSiteId] = useState<string | null>(null);

  /* ---------------- (a) Business sites ---------------- */
  const sites = study.locationSites;
  const siteErrors = useMemo(
    () => new Map(sites.map((s) => [s.id, validateBusinessSite(s)])),
    [sites],
  );
  const siteTotals = useMemo(
    () => new Map(sites.map((s) => [s.id, businessSiteTotals(s)])),
    [sites],
  );
  const cheapestBusiness = useMemo(() => {
    if (sites.length === 0) return null;
    return sites.reduce((best, s) => {
      const t = siteTotals.get(s.id);
      const bt = best ? siteTotals.get(best.id) : undefined;
      if (!t) return best;
      if (!bt || t.periodTotal < bt.periodTotal) return s;
      return best;
    }, sites[0] as LocationSite | undefined) ?? null;
  }, [sites, siteTotals]);
  const firstTwo = sites.length >= 2 ? compareBusinessSites(sites[0] as LocationSite, sites[1] as LocationSite) : null;
  const crossover = sites.length >= 2 ? businessCrossover(sites[0] as LocationSite, sites[1] as LocationSite) : null;
  const businessChart = useMemo(() => {
    if (sites.length < 2) return [];
    const rows: { trips: number; [key: string]: number }[] = [];
    for (let t = 0; t <= 150; t += 10) {
      const row: { trips: number; [key: string]: number } = { trips: t };
      for (const s of sites.slice(0, 2)) {
        row[s.name] = businessSiteTotals({ ...s, tripsPerMonth: t }).periodTotal;
      }
      rows.push(row);
    }
    return rows;
  }, [sites]);

  const updateSite = (id: string, patch: Partial<LocationSite>): void => {
    setStudy((s) => ({ ...s, locationSites: s.locationSites.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  };
  const addSite = (): void => {
    const n = sites.length + 1;
    const site: LocationSite = {
      id: `site-${Date.now()}`,
      name: `Site ${String.fromCharCode(64 + n)} — new`,
      setupCost: 0, rentMonthly: 0, securityMonthly: 0, operatingMonthly: 0,
      distanceKm: 0, tripsPerMonth: 40, costPerKm: 12, periodMonths: 12,
    };
    setStudy((s) => ({ ...s, locationSites: [...s.locationSites, site] }));
  };
  const deleteSite = (id: string): void => {
    setStudy((s) => ({ ...s, locationSites: s.locationSites.filter((x) => x.id !== id) }));
    setDeleteSiteId(null);
  };

  /* ---------------- (b) Lecture 6 classroom sites ---------------- */
  const csites = study.classroomSites;
  const cErrors = useMemo(
    () => new Map(csites.map((s) => [s.id, validateClassroomSite(s)])),
    [csites],
  );
  const cTotals = useMemo(
    () => new Map(csites.map((s) => [s.id, classroomSiteTotals(s)])),
    [csites],
  );
  const cCompare = csites.length >= 2 ? compareClassroomSites(csites[0] as ClassroomSite, csites[1] as ClassroomSite) : null;
  const cCrossExact = csites.length >= 2 ? classroomCrossover(csites[0] as ClassroomSite, csites[1] as ClassroomSite) : null;
  const cCrossRounded = csites.length >= 2 ? classroomCrossover(csites[0] as ClassroomSite, csites[1] as ClassroomSite, { roundRateCoefficients: true }) : null;
  const classroomChart = useMemo(() => {
    if (csites.length < 2) return [];
    const rows: { qty: number; [key: string]: number }[] = [];
    for (let q = 0; q <= 60000; q += 5000) {
      const row: { qty: number; [key: string]: number } = { qty: q };
      for (const s of csites.slice(0, 2)) {
        row[s.name] = classroomSiteTotals({ ...s, quantityM3: q }).total;
      }
      rows.push(row);
    }
    return rows;
  }, [csites]);
  const updateClassroomSite = (id: string, patch: Partial<ClassroomSite>): void => {
    setStudy((s) => ({ ...s, classroomSites: s.classroomSites.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  };
  const loadLecture6 = (): void => {
    setStudy((s) => ({ ...s, classroomSites: LECTURE6_SITES.map((x) => ({ ...x })) }));
  };

  /* ---------------- (c) Taxi ---------------- */
  const taxi = study.taxi;
  const taxiErrors = useMemo(() => validateTaxiInputs(taxi), [taxi]);
  const taxiResult = useMemo(() => taxiAnalysis(taxi), [taxi]);
  const updateTaxi = (patch: Partial<TaxiInputs>): void => {
    setStudy((s) => ({ ...s, taxi: { ...s.taxi, ...patch } }));
  };

  return (
    <>
      <PageHeader
        eyebrow="Module 6 · Location & Cost Analysis"
        title="Location Comparison"
        description="Three separate analyses. The optional physical centre is a business choice in EGP; the Lecture 6 exercises keep their original dollars, cubic metres, kilometres and Egyptian pounds — no currency is ever converted without an explicit rate."
      />

      {/* ============ (a) Business ============ */}
      <Card
        title="A. Optional physical centre — business comparison"
        subtitle="The online-only business does NOT inherit these costs. A physical centre is an explicit hybrid option, costed here on its own."
        action={<Button onClick={addSite}>+ Add site</Button>}
      >
        {sites.length === 0 && <p className="text-[13px] text-slate-custom">No sites yet — add one to compare.</p>}
        <div className="grid gap-4 lg:grid-cols-2">
          {sites.map((s) => {
            const errs = siteErrors.get(s.id) ?? [];
            const t = siteTotals.get(s.id);
            return (
              <div key={s.id} className="rounded-lg border border-line p-4">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <TextInput value={s.name} onChange={(v) => updateSite(s.id, { name: v })} ariaLabel={`Name of ${s.id}`} />
                  {cheapestBusiness?.id === s.id && <Badge tone="teal">Cheapest</Badge>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Setup (one-off, EGP)"><NumberInput value={s.setupCost} min={0} step={1000} onChange={(v) => updateSite(s.id, { setupCost: v })} ariaLabel="Setup cost" /></Field>
                  <Field label="Rent / month (EGP)"><NumberInput value={s.rentMonthly} min={0} step={1000} onChange={(v) => updateSite(s.id, { rentMonthly: v })} ariaLabel="Monthly rent" /></Field>
                  <Field label="Security / month (EGP)"><NumberInput value={s.securityMonthly} min={0} step={500} onChange={(v) => updateSite(s.id, { securityMonthly: v })} ariaLabel="Monthly security" /></Field>
                  <Field label="Operating / month (EGP)"><NumberInput value={s.operatingMonthly} min={0} step={500} onChange={(v) => updateSite(s.id, { operatingMonthly: v })} ariaLabel="Monthly operating cost" /></Field>
                  <Field label="Distance (km)"><NumberInput value={s.distanceKm} min={0} onChange={(v) => updateSite(s.id, { distanceKm: v })} ariaLabel="Distance in km" /></Field>
                  <Field label="Trips / month"><NumberInput value={s.tripsPerMonth} min={0} onChange={(v) => updateSite(s.id, { tripsPerMonth: v })} ariaLabel="Trips per month" /></Field>
                  <Field label="Cost / km (EGP)"><NumberInput value={s.costPerKm} min={0} onChange={(v) => updateSite(s.id, { costPerKm: v })} ariaLabel="Cost per km" /></Field>
                  <Field label="Working period (months)"><NumberInput value={s.periodMonths} min={1} onChange={(v) => updateSite(s.id, { periodMonths: v })} ariaLabel="Working period in months" /></Field>
                </div>
                {errs.length > 0 && (
                  <div className="mt-3">
                    <Callout tone="danger" title="Invalid inputs">
                      <ul className="list-disc pl-5">{errs.map((e, i) => (<li key={i}>{e.message}</li>))}</ul>
                    </Callout>
                  </div>
                )}
                {t && (
                  <div className="mt-3 space-y-1 border-t border-line pt-3 text-[13px]">
                    <p className="flex justify-between"><span className="text-slate-custom">Transport / month = distance × trips × cost/km</span><strong className="text-navy">{formatEGP(t.transportMonthly)}</strong></p>
                    <p className="flex justify-between"><span className="text-slate-custom">Monthly total</span><strong className="text-navy">{formatEGP(t.monthlyTotal)}</strong></p>
                    <p className="flex justify-between"><span className="text-slate-custom">Period total ({s.periodMonths} months)</span><strong className="text-navy">{formatEGP(t.periodTotal)}</strong></p>
                  </div>
                )}
                <div className="mt-3">
                  {deleteSiteId === s.id ? (
                    <span className="flex gap-1.5">
                      <Button variant="danger" onClick={() => deleteSite(s.id)}>Confirm delete</Button>
                      <Button variant="ghost" onClick={() => setDeleteSiteId(null)}>Cancel</Button>
                    </span>
                  ) : (
                    <Button variant="ghost" onClick={() => setDeleteSiteId(s.id)}>Delete site</Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {firstTwo && sites[0] && sites[1] && (
          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Kpi label={`${sites[0].name} — period total`} value={formatEGP(firstTwo.a.periodTotal)} sub="Setup + monthly × months" tone="navy" />
              <Kpi label={`${sites[1].name} — period total`} value={formatEGP(firstTwo.b.periodTotal)} sub="Setup + monthly × months" tone="navy" />
              <Kpi label="Difference" value={formatEGP(Math.abs(firstTwo.difference))} sub={`${firstTwo.cheaperName} is cheaper`} tone="teal" />
            </div>
            <Callout tone="info" title="Transport-volume crossover (trips/month) — finding E-06">
              {crossover && crossover.exists ? (
                <p>
                  The two sites cost the same at <strong>{formatNumber(crossover.tripsPerMonth, 2)} trips/month</strong>{" "}
                  (period total {formatEGP(crossover.periodTotalAtCrossover)} at the crossover). Below that volume{" "}
                  {firstTwo.cheaperName} is cheaper; above it, the other site becomes cheaper. At the baseline 40 trips/month,{" "}
                  Site B — 6th of October is cheaper by {formatEGP(123360)}.
                </p>
              ) : (
                <p>{crossover ? crossover.reason : "Add two sites to compute a crossover."}</p>
              )}
              <p className="mt-1">
                The blueprint&apos;s &ldquo;no break-even volume&rdquo; statement (§3.4 / LOC-02) concerns <strong>fixed costs alone</strong> — on
                setup + rent + security + operating, Site B is cheaper at every volume. The crossover above is a different variable: it
                includes transport, which grows with trips. Both statements are true; they answer different questions.
              </p>
            </Callout>
            {businessChart.length > 0 && sites[0] && sites[1] && (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={businessChart} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                    <CartesianGrid stroke="#D5DEE6" strokeDasharray="3 3" />
                    <XAxis dataKey="trips" tick={{ fontSize: 12, fill: "#5B6B7A" }} label={{ value: "Trips / month", position: "insideBottom", offset: -4, fontSize: 12, fill: "#5B6B7A" }} />
                    <YAxis tick={{ fontSize: 12, fill: "#5B6B7A" }} tickFormatter={(v: number) => formatNumber(v)} />
                    <Tooltip formatter={(value: unknown, name: unknown) => [formatEGP(Number(value)), String(name)]} />
                    <Legend />
                    <Line type="monotone" dataKey={sites[0].name} stroke="#0F2A44" strokeWidth={2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey={sites[1].name} stroke="#0E7C7B" strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* ============ (b) Lecture 6 classroom ============ */}
      <div className="mt-5">
        <Card
          title="B. Lecture 6 — highway site selection (classroom example)"
          subtitle="Original units: USD, m³, km, $1.15 / m³ / km. Working period 17 weeks; the board treats 17 weeks as 4 months for rent."
          action={<Button variant="secondary" onClick={loadLecture6}>Load Lecture 6 example</Button>}
        >
          <div className="grid gap-4 lg:grid-cols-2">
            {csites.map((s) => {
              const errs = cErrors.get(s.id) ?? [];
              const t = cTotals.get(s.id);
              return (
                <div key={s.id} className="rounded-lg border border-line p-4">
                  <h3 className="mb-3 text-[15px] font-semibold text-navy">{s.name}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Average distance (km)"><NumberInput value={s.distanceKm} min={0} step={0.1} onChange={(v) => updateClassroomSite(s.id, { distanceKm: v })} ariaLabel="Average distance" /></Field>
                    <Field label="Material quantity (m³)"><NumberInput value={s.quantityM3} min={0} step={1000} onChange={(v) => updateClassroomSite(s.id, { quantityM3: v })} ariaLabel="Material quantity" /></Field>
                    <Field label="Hauling rate ($ / m³ / km)"><NumberInput value={s.ratePerM3PerKm} min={0} step={0.05} onChange={(v) => updateClassroomSite(s.id, { ratePerM3PerKm: v })} ariaLabel="Hauling rate" /></Field>
                    <Field label="Setup cost ($)"><NumberInput value={s.setupCost} min={0} step={1000} onChange={(v) => updateClassroomSite(s.id, { setupCost: v })} ariaLabel="Setup cost" /></Field>
                    <Field label="Rent / month ($)"><NumberInput value={s.rentMonthly} min={0} step={100} onChange={(v) => updateClassroomSite(s.id, { rentMonthly: v })} ariaLabel="Monthly rent" /></Field>
                    <Field label="Rent period (months)"><NumberInput value={s.rentMonths} min={0} onChange={(v) => updateClassroomSite(s.id, { rentMonths: v })} ariaLabel="Rent period in months" /></Field>
                    <Field label="Security / week ($)"><NumberInput value={s.securityWeekly} min={0} step={10} onChange={(v) => updateClassroomSite(s.id, { securityWeekly: v })} ariaLabel="Weekly security cost" /></Field>
                    <Field label="Working period (weeks)"><NumberInput value={s.securityWeeks} min={0} onChange={(v) => updateClassroomSite(s.id, { securityWeeks: v })} ariaLabel="Working period in weeks" /></Field>
                  </div>
                  {errs.length > 0 && (
                    <div className="mt-3">
                      <Callout tone="danger" title="Invalid inputs">
                        <ul className="list-disc pl-5">{errs.map((e, i) => (<li key={i}>{e.message}</li>))}</ul>
                      </Callout>
                    </div>
                  )}
                  {t && (
                    <div className="mt-3 space-y-1 border-t border-line pt-3 text-[13px]">
                      <p className="flex justify-between"><span className="text-slate-custom">Fixed = setup + rent×months + security×weeks</span><strong className="text-navy">{usd(t.fixed)}</strong></p>
                      <p className="flex justify-between"><span className="text-slate-custom">Variable = rate × distance × quantity</span><strong className="text-navy">{usd(t.variable)}</strong></p>
                      <p className="flex justify-between"><span className="text-slate-custom">Total cost</span><strong className="text-navy">{usd(t.total)}</strong></p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {cCompare && csites[0] && csites[1] && (
            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Kpi label="Site A total" value={usd(cCompare.a.total)} sub={`Fixed ${usd(cCompare.a.fixed)} · variable ${usd(cCompare.a.variable)}`} tone="navy" />
                <Kpi label="Site B total" value={usd(cCompare.b.total)} sub={`Fixed ${usd(cCompare.b.fixed)} · variable ${usd(cCompare.b.variable)}`} tone="navy" />
                <Kpi label="Saving" value={usd(Math.abs(cCompare.difference))} sub={`${cCompare.cheaperName} is cheaper at ${formatNumber(csites[0].quantityM3)} m³`} tone="teal" />
              </div>
              <Callout tone="info" title="Crossover quantity — exact vs the lecturer's rounded coefficients">
                {cCrossExact && cCrossExact.exists && (
                  <p>
                    Exact coefficients: {usd(cCompare.a.fixed, 0)} + {formatNumber(csites[0].ratePerM3PerKm * csites[0].distanceKm, 3)}V ={" "}
                    {usd(cCompare.b.fixed, 0)} + {formatNumber(csites[1].ratePerM3PerKm * csites[1].distanceKm, 3)}V →{" "}
                    <strong>V* = {formatNumber(cCrossExact.quantityM3, 0)} m³</strong> (common total {usd(cCrossExact.totalAtCrossover)}).
                    Below V* Site A is cheaper; above it Site B is cheaper.
                  </p>
                )}
                {cCrossRounded && cCrossRounded.exists && (
                  <p className="mt-1">
                    With the lecturer&apos;s rounded coefficients (6.9V vs 4.9V): <strong>V* = {formatNumber(cCrossRounded.quantityM3, 0)} m³</strong>.
                    The two values differ only because of the rounding; the exact 17,473 m³ is the consistent one.
                  </p>
                )}
                {(!cCrossExact || !cCrossExact.exists) && <p>{cCrossExact && !cCrossExact.exists ? cCrossExact.reason : "Add two sites to compute a crossover."}</p>}
              </Callout>
              <Callout tone="warning" title="Board discrepancy D3 — not reproduced, not hidden">
                <p>
                  The board writes &ldquo;V = 17.44 m³&rdquo; for the crossover. That value does not reproduce from the board&apos;s own equation
                  (19,000 + 6.9V = 53,160 + 4.945V gives V ≈ 17,473 m³). The board figure is shown here as transcribed and is not used anywhere.
                </p>
              </Callout>
              {classroomChart.length > 0 && csites[0] && csites[1] && (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={classroomChart} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                      <CartesianGrid stroke="#D5DEE6" strokeDasharray="3 3" />
                      <XAxis dataKey="qty" tick={{ fontSize: 12, fill: "#5B6B7A" }} label={{ value: "Material quantity (m³)", position: "insideBottom", offset: -4, fontSize: 12, fill: "#5B6B7A" }} />
                      <YAxis tick={{ fontSize: 12, fill: "#5B6B7A" }} tickFormatter={(v: number) => formatNumber(v)} />
                      <Tooltip formatter={(value: unknown, name: unknown) => [usd(Number(value)), String(name)]} />
                      <Legend />
                      <Line type="monotone" dataKey={csites[0].name} stroke="#0F2A44" strokeWidth={2} dot={false} isAnimationActive={false} />
                      <Line type="monotone" dataKey={csites[1].name} stroke="#0E7C7B" strokeWidth={2} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* ============ (c) Taxi ============ */}
      <div className="mt-5">
        <Card title="C. Lecture 6 — taxi operating cost (classroom example)" subtitle="Original units: LE, km, LE/km. Annual distance 50,000 km with an extra 2,000 km case.">
          {taxiErrors.length > 0 && (
            <div className="mb-4">
              <Callout tone="danger" title="Invalid inputs">
                <ul className="list-disc pl-5">{taxiErrors.map((e, i) => (<li key={i}>{e.message}</li>))}</ul>
              </Callout>
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-[14px] font-semibold text-navy">Fixed costs (per year)</h3>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Garage / month (LE)"><NumberInput value={taxi.garageMonthly} min={0} onChange={(v) => updateTaxi({ garageMonthly: v })} ariaLabel="Garage per month" /></Field>
                <Field label="Insurance & taxes / year (LE)"><NumberInput value={taxi.insuranceYearly} min={0} onChange={(v) => updateTaxi({ insuranceYearly: v })} ariaLabel="Insurance and taxes per year" /></Field>
                <Field label="Depreciation / year (LE)"><NumberInput value={taxi.depreciationYearly} min={0} onChange={(v) => updateTaxi({ depreciationYearly: v })} ariaLabel="Fixed depreciation per year" /></Field>
                <Field label="Annual distance (km)"><NumberInput value={taxi.annualKm} min={0} step={1000} onChange={(v) => updateTaxi({ annualKm: v })} ariaLabel="Annual distance" /></Field>
                <Field label="Extra distance (km)"><NumberInput value={taxi.extraKm} min={0} step={100} onChange={(v) => updateTaxi({ extraKm: v })} ariaLabel="Extra distance" /></Field>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-[14px] font-semibold text-navy">Variable costs (per km, LE)</h3>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Gasoline"><NumberInput value={taxi.gasolinePerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ gasolinePerKm: v })} ariaLabel="Gasoline per km" /></Field>
                <Field label="Oil"><NumberInput value={taxi.oilPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ oilPerKm: v })} ariaLabel="Oil per km" /></Field>
                <Field label="Tires"><NumberInput value={taxi.tiresPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ tiresPerKm: v })} ariaLabel="Tires per km" /></Field>
                <Field label="Depreciation (usage)"><NumberInput value={taxi.depreciationPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ depreciationPerKm: v })} ariaLabel="Depreciation per km" /></Field>
                <Field label="Repairs"><NumberInput value={taxi.repairsPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ repairsPerKm: v })} ariaLabel="Repairs per km" /></Field>
                <Field label="Driver"><NumberInput value={taxi.driverPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ driverPerKm: v })} ariaLabel="Driver per km" /></Field>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label="Fixed cost / year" value={le(taxiResult.fixed)} sub="Garage×12 + insurance + fixed depreciation" tone="navy" />
            <Kpi label="Cost / km (board rate)" value={`${formatNumber(taxiResult.boardRate, 2)} LE`} sub={`Components sum to ${formatNumber(taxiResult.componentRate, 3)} LE/km`} tone="gold" />
            <Kpi label="Total at 50,000 km" value={le(taxiResult.total)} sub={`Variable ${le(taxiResult.variable)}`} tone="teal" />
            <Kpi label={`Total with +${formatNumber(taxi.extraKm)} km`} value={le(taxiResult.totalWithExtra)} sub={`Extra variable ${le(taxiResult.extraVariable)}`} tone="teal" />
          </div>
          <div className="mt-4">
            <DataTable
              headers={["", "Board rate (0.44 LE/km)", "Component-sum rate (0.447 LE/km)"]}
              rows={[
                ["Variable cost", le(taxiResult.variable), le(taxiResult.variableAtComponentRate)],
                ["Total cost", le(taxiResult.total), le(taxiResult.totalAtComponentRate)],
                ["Cost / km, normal", `${formatNumber(taxiResult.costPerKmNormal, 3)} LE`, `${formatNumber(taxiResult.costPerKmNormalAtComponentRate, 3)} LE`],
                ["Cost / km, with extra", `${formatNumber(taxiResult.costPerKmWithExtra, 4)} LE`, `${formatNumber(taxiResult.costPerKmWithExtraAtComponentRate, 4)} LE`],
              ]}
              caption="Corrected totals use the board's stated rate 0.44 LE/km. The component-sum column shows what the totals would be at the exact sum of the components."
            />
          </div>
          <div className="mt-4">
            <Callout tone="warning" title="Board arithmetic discrepancies (D4) — transcribed, corrected, never silently replaced">
              <ul className="list-disc pl-5">
                {taxiResult.boardDiscrepancy.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
              <p className="mt-2 font-semibold">Board as written vs corrected recomputation (at 0.44 LE/km):</p>
              <DataTable
                headers={["", "Board as written", "Corrected"]}
                rows={[
                  ["Variable cost", "22,400 LE", "22,000 LE"],
                  ["Total cost", "25,300 LE", "24,900 LE"],
                  ["Extra variable cost", "898 LE", "880 LE"],
                  ["Total with extra distance", "26,196 LE", "25,780 LE"],
                ]}
              />
            </Callout>
          </div>
        </Card>
      </div>
    </>
  );
}
