"use client";
/**
 * Module 6 — Location & cost analysis.
 * Three separate use cases, kept apart: (a) the optional physical-centre
 * comparison for the business (EGP); (b) the Lecture 6 classroom
 * site-selection exercise in its original units (USD, m³, km); (c) the
 * Lecture 6 taxi operating-cost example (LE), with the board's arithmetic
 * discrepancies shown next to the corrected recomputation.
 *
 * Redesign: a decision summary leads the business section (cheapest site,
 * saving, crossover verdict); both crossover charts mark their crossover
 * point with a reference line + dot and carry a Y-axis unit; engine
 * English strings (crossover reasons, taxi discrepancies) are re-derived
 * in the active locale; "Load Lecture 6 example" asks first.
 */
import { useMemo, useState } from "react";
import {
  CartesianGrid, Legend, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { ClassroomSite, LocationSite, TaxiInputs } from "@/lib/types";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import {
  businessCrossover, businessSiteTotals, classroomCrossover, classroomSiteTotals,
  compareBusinessSites, compareClassroomSites, taxiAnalysis,
  validateBusinessSite, validateClassroomSite, validateTaxiInputs,
} from "@/lib/engines/location";
import {
  Badge, Button, Callout, Card, DataTable, Field, Kpi, NumberInput, PageHeader, TextInput,
} from "@/components/ui";
import { LECTURE6_SITES } from "@/lib/data/baseline";

export default function LocationPage() {
  const { study, setStudy } = useStudy();
  const { t, formatNumber, formatCurrencyEGP } = useLocale();
  const [deleteSiteId, setDeleteSiteId] = useState<string | null>(null);
  const [confirmLoad, setConfirmLoad] = useState(false);
  const loc = t.academic.location;

  const usd = (n: number, d = 0): string => `$${formatNumber(n, d)}`;
  const le = (n: number, d = 0): string => `${formatNumber(n, d)} LE`;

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

  /** Localised "no crossover" reason, re-derived from the site inputs. */
  const businessNoCrossover = (): string => {
    if (!sites[0] || !sites[1]) return loc.noCrossoverFallback;
    const a = sites[0];
    const b = sites[1];
    if (a.periodMonths !== b.periodMonths) return loc.noCrossoverPeriods;
    const rateA = a.distanceKm * a.costPerKm;
    const rateB = b.distanceKm * b.costPerKm;
    if (rateA === rateB) return loc.noCrossoverSameRate;
    const fixedA = a.rentMonthly + a.securityMonthly + a.operatingMonthly;
    const fixedB = b.rentMonthly + b.securityMonthly + b.operatingMonthly;
    const trips = (b.setupCost + a.periodMonths * fixedB - (a.setupCost + a.periodMonths * fixedA)) / (a.periodMonths * (rateA - rateB));
    return loc.noCrossoverNegative(formatNumber(trips, 2));
  };

  const updateSite = (id: string, patch: Partial<LocationSite>): void => {
    setStudy((s) => ({ ...s, locationSites: s.locationSites.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  };
  const addSite = (): void => {
    const n = sites.length + 1;
    const site: LocationSite = {
      id: `site-${Date.now()}`,
      name: loc.newSiteName(String.fromCharCode(64 + n)),
      setupCost: 0, rentMonthly: 0, securityMonthly: 0, operatingMonthly: 0,
      distanceKm: 0, tripsPerMonth: 40, costPerKm: 12, periodMonths: 12,
    };
    setStudy((s) => ({ ...s, locationSites: [...s.locationSites, site] }));
  };
  const deleteSite = (id: string): void => {
    setStudy((s) => ({ ...s, locationSites: s.locationSites.filter((x) => x.id !== id) }));
    setDeleteSiteId(null);
  };
  const businessFieldLabel = (field: string): string => {
    const m: Record<string, string> = {
      setupCost: loc.fields.setup, rentMonthly: loc.fields.rent, securityMonthly: loc.fields.security,
      operatingMonthly: loc.fields.operating, distanceKm: loc.fields.distance, tripsPerMonth: loc.fields.trips,
      costPerKm: loc.fields.costPerKm, periodMonths: loc.fields.period,
    };
    return m[field] ?? field;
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

  const classroomNoCrossover = (): string => {
    if (!csites[0] || !csites[1]) return loc.noCrossoverFallback;
    const a = csites[0];
    const b = csites[1];
    const rateA = a.ratePerM3PerKm * a.distanceKm;
    const rateB = b.ratePerM3PerKm * b.distanceKm;
    if (rateA === rateB) return loc.classroomNoCrossoverSameRate;
    const qty = (classroomSiteTotals(b).fixed - classroomSiteTotals(a).fixed) / (rateA - rateB);
    return loc.classroomNoCrossoverNegative(formatNumber(qty, 0));
  };

  const updateClassroomSite = (id: string, patch: Partial<ClassroomSite>): void => {
    setStudy((s) => ({ ...s, classroomSites: s.classroomSites.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  };
  const loadLecture6 = (): void => {
    setStudy((s) => ({ ...s, classroomSites: LECTURE6_SITES.map((x) => ({ ...x })) }));
    setConfirmLoad(false);
  };
  const classroomFieldLabel = (field: string): string => {
    const m: Record<string, string> = {
      distanceKm: loc.classroomFields.distance, quantityM3: loc.classroomFields.quantity,
      ratePerM3PerKm: loc.classroomFields.rate, setupCost: loc.classroomFields.setup,
      rentMonthly: loc.classroomFields.rent, rentMonths: loc.classroomFields.rentMonths,
      securityWeekly: loc.classroomFields.securityWeekly, securityWeeks: loc.classroomFields.securityWeeks,
    };
    return m[field] ?? field;
  };

  /* ---------------- (c) Taxi ---------------- */
  const taxi = study.taxi;
  const taxiErrors = useMemo(() => validateTaxiInputs(taxi), [taxi]);
  const taxiResult = useMemo(() => taxiAnalysis(taxi), [taxi]);
  const updateTaxi = (patch: Partial<TaxiInputs>): void => {
    setStudy((s) => ({ ...s, taxi: { ...s.taxi, ...patch } }));
  };
  const taxiFieldLabel = (field: string): string => {
    const m: Record<string, string> = {
      garageMonthly: loc.taxiFields.garage, insuranceYearly: loc.taxiFields.insurance,
      depreciationYearly: loc.taxiFields.depreciationYearly, annualKm: loc.taxiFields.annualKm,
      extraKm: loc.taxiFields.extraKm, gasolinePerKm: loc.taxiFields.gasoline, oilPerKm: loc.taxiFields.oil,
      tiresPerKm: loc.taxiFields.tires, depreciationPerKm: loc.taxiFields.depreciationPerKm,
      repairsPerKm: loc.taxiFields.repairs, driverPerKm: loc.taxiFields.driver,
    };
    return m[field] ?? field;
  };
  const fieldErrorText = (field: string, label: string, message: string): string =>
    message.includes("cannot be negative")
      ? t.academic.validation.fieldNegative(label)
      : t.academic.validation.fieldFinite(label);

  const otherSite = (name: string): string => {
    if (!sites[0] || !sites[1]) return name;
    return sites[0].name === name ? sites[1].name : sites[0].name;
  };

  return (
    <>
      <PageHeader
        eyebrow={loc.eyebrow}
        title={loc.title}
        description={loc.description}
      />

      {/* Decision summary — business sites */}
      <Card title={loc.decisionTitle} className="mb-5">
        {firstTwo && cheapestBusiness ? (
          <div className="space-y-1 text-body leading-relaxed text-ink">
            <p className="font-semibold">
              {loc.decisionCheaper(cheapestBusiness.name, formatCurrencyEGP(Math.abs(firstTwo.difference)))}
            </p>
            <p className="text-ink-soft">
              {loc.decisionAtBaseline(formatNumber(sites[0]?.tripsPerMonth ?? 0), cheapestBusiness.name)}
            </p>
            <p className="text-ink-soft">
              {crossover && crossover.exists
                ? loc.decisionCrossover(formatNumber(crossover.tripsPerMonth, 2))
                : loc.decisionNoCrossover}
            </p>
          </div>
        ) : (
          <p className="text-body text-muted">{loc.decisionNoSites}</p>
        )}
      </Card>

      {/* ============ (a) Business ============ */}
      <Card
        title={loc.sectionATitle}
        subtitle={loc.sectionASub}
        action={<Button onClick={addSite}>{loc.addSite}</Button>}
      >
        {sites.length === 0 && <p className="text-body text-muted">{loc.noSites}</p>}
        <div className="grid gap-4 lg:grid-cols-2">
          {sites.map((s) => {
            const errs = siteErrors.get(s.id) ?? [];
            const tt = siteTotals.get(s.id);
            return (
              <div key={s.id} className="rounded-lg border border-border p-4">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <TextInput value={s.name} onChange={(v) => updateSite(s.id, { name: v })} ariaLabel={loc.siteNameLabel(s.id)} />
                  {cheapestBusiness?.id === s.id && <Badge tone="teal">{t.academic.common.cheapest}</Badge>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label={loc.fields.setup}><NumberInput value={s.setupCost} min={0} step={1000} onChange={(v) => updateSite(s.id, { setupCost: v })} ariaLabel={loc.fields.setup} /></Field>
                  <Field label={loc.fields.rent}><NumberInput value={s.rentMonthly} min={0} step={1000} onChange={(v) => updateSite(s.id, { rentMonthly: v })} ariaLabel={loc.fields.rent} /></Field>
                  <Field label={loc.fields.security}><NumberInput value={s.securityMonthly} min={0} step={500} onChange={(v) => updateSite(s.id, { securityMonthly: v })} ariaLabel={loc.fields.security} /></Field>
                  <Field label={loc.fields.operating}><NumberInput value={s.operatingMonthly} min={0} step={500} onChange={(v) => updateSite(s.id, { operatingMonthly: v })} ariaLabel={loc.fields.operating} /></Field>
                  <Field label={loc.fields.distance}><NumberInput value={s.distanceKm} min={0} onChange={(v) => updateSite(s.id, { distanceKm: v })} ariaLabel={loc.fields.distance} /></Field>
                  <Field label={loc.fields.trips}><NumberInput value={s.tripsPerMonth} min={0} onChange={(v) => updateSite(s.id, { tripsPerMonth: v })} ariaLabel={loc.fields.trips} /></Field>
                  <Field label={loc.fields.costPerKm}><NumberInput value={s.costPerKm} min={0} onChange={(v) => updateSite(s.id, { costPerKm: v })} ariaLabel={loc.fields.costPerKm} /></Field>
                  <Field label={loc.fields.period}><NumberInput value={s.periodMonths} min={1} onChange={(v) => updateSite(s.id, { periodMonths: v })} ariaLabel={loc.fields.period} /></Field>
                </div>
                {errs.length > 0 && (
                  <div className="mt-3">
                    <Callout tone="danger" title={t.academic.common.invalidInputs}>
                      <ul className="list-disc ps-5">{errs.map((e, i) => (<li key={i}>{fieldErrorText(e.field, businessFieldLabel(e.field), e.message)}</li>))}</ul>
                    </Callout>
                  </div>
                )}
                {tt && (
                  <div className="mt-3 space-y-1 border-t border-border pt-3 text-body">
                    <p className="flex justify-between gap-3"><span className="text-muted">{loc.totals.transportMonthly}</span><strong className="tnum text-ink">{formatCurrencyEGP(tt.transportMonthly)}</strong></p>
                    <p className="flex justify-between gap-3"><span className="text-muted">{loc.totals.monthlyTotal}</span><strong className="tnum text-ink">{formatCurrencyEGP(tt.monthlyTotal)}</strong></p>
                    <p className="flex justify-between gap-3"><span className="text-muted">{loc.totals.periodTotal(formatNumber(s.periodMonths))}</span><strong className="tnum text-ink">{formatCurrencyEGP(tt.periodTotal)}</strong></p>
                  </div>
                )}
                <div className="mt-3">
                  {deleteSiteId === s.id ? (
                    <span className="flex gap-1.5">
                      <Button variant="danger" onClick={() => deleteSite(s.id)}>{t.academic.common.confirmDelete}</Button>
                      <Button variant="ghost" onClick={() => setDeleteSiteId(null)}>{t.academic.common.cancel}</Button>
                    </span>
                  ) : (
                    <Button variant="ghost" onClick={() => setDeleteSiteId(s.id)}>{t.academic.common.deleteLabel}</Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {firstTwo && sites[0] && sites[1] && (
          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Kpi label={loc.comparison.periodTotalLabel(sites[0].name)} value={formatCurrencyEGP(firstTwo.a.periodTotal)} sub={loc.comparison.periodTotalSub} tone="navy" />
              <Kpi label={loc.comparison.periodTotalLabel(sites[1].name)} value={formatCurrencyEGP(firstTwo.b.periodTotal)} sub={loc.comparison.periodTotalSub} tone="navy" />
              <Kpi label={loc.comparison.differenceLabel} value={formatCurrencyEGP(Math.abs(firstTwo.difference))} sub={loc.comparison.differenceSub(firstTwo.cheaperName)} tone="teal" />
            </div>
            <Callout tone="info" title={loc.crossoverTitle}>
              {crossover && crossover.exists ? (
                <p>
                  {loc.crossoverBody(
                    formatNumber(crossover.tripsPerMonth, 2),
                    formatCurrencyEGP(crossover.periodTotalAtCrossover),
                    firstTwo.cheaperName,
                    otherSite(firstTwo.cheaperName),
                    formatNumber(sites[0].tripsPerMonth),
                    formatCurrencyEGP(Math.abs(firstTwo.difference)),
                  )}
                </p>
              ) : (
                <p>{businessNoCrossover()}</p>
              )}
              <p className="mt-1">{loc.fixedCostNote}</p>
            </Callout>
            {businessChart.length > 0 && sites[0] && sites[1] && (
              <div>
                <div className="h-72 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={businessChart} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                      <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" />
                      <XAxis dataKey="trips" type="number" domain={[0, 150]} ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150]} tick={{ fontSize: 12, fill: "#667085" }} label={{ value: loc.chartXBusiness, position: "insideBottom", offset: -4, fontSize: 12, fill: "#667085" }} />
                      <YAxis width={90} tick={{ fontSize: 12, fill: "#667085" }} tickFormatter={(v: number) => formatNumber(v)} label={{ value: loc.chartYBusiness, angle: -90, position: "insideLeft", fontSize: 12, fill: "#667085" }} />
                      <Tooltip formatter={(value: unknown, name: unknown) => [formatCurrencyEGP(Number(value)), String(name)]} />
                      <Legend />
                      <Line type="monotone" dataKey={sites[0].name} stroke="#172033" strokeWidth={2} dot={false} isAnimationActive={false} />
                      <Line type="monotone" dataKey={sites[1].name} stroke="#2855A6" strokeWidth={2} dot={false} isAnimationActive={false} />
                      {crossover && crossover.exists && (
                        <ReferenceLine x={crossover.tripsPerMonth} stroke="#2855A6" strokeDasharray="4 3" />
                      )}
                      {crossover && crossover.exists && (
                        <ReferenceDot
                          x={crossover.tripsPerMonth}
                          y={crossover.periodTotalAtCrossover}
                          r={5}
                          fill="#2855A6"
                          stroke="#FFFFFF"
                          strokeWidth={2}
                          label={{ value: loc.crossoverMarker(formatNumber(crossover.tripsPerMonth, 2), formatCurrencyEGP(crossover.periodTotalAtCrossover)), position: "top", fontSize: 12, fill: "#2855A6" }}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-2 text-caption leading-relaxed text-muted">{loc.chartNoteBusiness}</p>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* ============ (b) Lecture 6 classroom ============ */}
      <div className="mt-5">
        <Card
          title={loc.sectionBTitle}
          subtitle={loc.sectionBSub}
          action={
            confirmLoad ? (
              <span className="flex gap-1.5">
                <Button variant="danger" onClick={loadLecture6}>{loc.loadLecture6Confirm}</Button>
                <Button variant="ghost" onClick={() => setConfirmLoad(false)}>{t.academic.common.cancel}</Button>
              </span>
            ) : (
              <Button variant="secondary" onClick={() => setConfirmLoad(true)}>{loc.loadLecture6}</Button>
            )
          }
        >
          {confirmLoad && (
            <div className="mb-4">
              <Callout tone="warning" title={loc.loadLecture6Confirm}><p>{loc.loadLecture6ConfirmBody}</p></Callout>
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            {csites.map((s) => {
              const errs = cErrors.get(s.id) ?? [];
              const tt = cTotals.get(s.id);
              return (
                <div key={s.id} className="rounded-lg border border-border p-4">
                  <h3 className="mb-3 text-subsection text-ink">{s.name}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label={loc.classroomFields.distance}><NumberInput value={s.distanceKm} min={0} step={0.1} onChange={(v) => updateClassroomSite(s.id, { distanceKm: v })} ariaLabel={loc.classroomFields.distance} /></Field>
                    <Field label={loc.classroomFields.quantity}><NumberInput value={s.quantityM3} min={0} step={1000} onChange={(v) => updateClassroomSite(s.id, { quantityM3: v })} ariaLabel={loc.classroomFields.quantity} /></Field>
                    <Field label={loc.classroomFields.rate}><NumberInput value={s.ratePerM3PerKm} min={0} step={0.05} onChange={(v) => updateClassroomSite(s.id, { ratePerM3PerKm: v })} ariaLabel={loc.classroomFields.rate} /></Field>
                    <Field label={loc.classroomFields.setup}><NumberInput value={s.setupCost} min={0} step={1000} onChange={(v) => updateClassroomSite(s.id, { setupCost: v })} ariaLabel={loc.classroomFields.setup} /></Field>
                    <Field label={loc.classroomFields.rent}><NumberInput value={s.rentMonthly} min={0} step={100} onChange={(v) => updateClassroomSite(s.id, { rentMonthly: v })} ariaLabel={loc.classroomFields.rent} /></Field>
                    <Field label={loc.classroomFields.rentMonths}><NumberInput value={s.rentMonths} min={0} onChange={(v) => updateClassroomSite(s.id, { rentMonths: v })} ariaLabel={loc.classroomFields.rentMonths} /></Field>
                    <Field label={loc.classroomFields.securityWeekly}><NumberInput value={s.securityWeekly} min={0} step={10} onChange={(v) => updateClassroomSite(s.id, { securityWeekly: v })} ariaLabel={loc.classroomFields.securityWeekly} /></Field>
                    <Field label={loc.classroomFields.securityWeeks}><NumberInput value={s.securityWeeks} min={0} onChange={(v) => updateClassroomSite(s.id, { securityWeeks: v })} ariaLabel={loc.classroomFields.securityWeeks} /></Field>
                  </div>
                  {errs.length > 0 && (
                    <div className="mt-3">
                      <Callout tone="danger" title={t.academic.common.invalidInputs}>
                        <ul className="list-disc ps-5">{errs.map((e, i) => (<li key={i}>{fieldErrorText(e.field, classroomFieldLabel(e.field), e.message)}</li>))}</ul>
                      </Callout>
                    </div>
                  )}
                  {tt && (
                    <div className="mt-3 space-y-1 border-t border-border pt-3 text-body">
                      <p className="flex justify-between gap-3"><span className="text-muted">{loc.classroomTotals.fixed}</span><strong className="tnum text-ink">{usd(tt.fixed)}</strong></p>
                      <p className="flex justify-between gap-3"><span className="text-muted">{loc.classroomTotals.variable}</span><strong className="tnum text-ink">{usd(tt.variable)}</strong></p>
                      <p className="flex justify-between gap-3"><span className="text-muted">{loc.classroomTotals.total}</span><strong className="tnum text-ink">{usd(tt.total)}</strong></p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {cCompare && csites[0] && csites[1] && (
            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Kpi label={loc.classroomComparison.siteATotal} value={usd(cCompare.a.total)} sub={loc.classroomComparison.fixedVariableSub(usd(cCompare.a.fixed), usd(cCompare.a.variable))} tone="navy" />
                <Kpi label={loc.classroomComparison.siteBTotal} value={usd(cCompare.b.total)} sub={loc.classroomComparison.fixedVariableSub(usd(cCompare.b.fixed), usd(cCompare.b.variable))} tone="navy" />
                <Kpi label={loc.classroomComparison.saving} value={usd(Math.abs(cCompare.difference))} sub={loc.classroomComparison.savingSub(cCompare.cheaperName, formatNumber(csites[0].quantityM3))} tone="teal" />
              </div>
              <Callout tone="info" title={loc.classroomCrossoverTitle}>
                {cCrossExact && cCrossExact.exists && (
                  <p>
                    {loc.classroomCrossoverExact(
                      usd(cCompare.a.fixed, 0),
                      formatNumber(csites[0].ratePerM3PerKm * csites[0].distanceKm, 3),
                      usd(cCompare.b.fixed, 0),
                      formatNumber(csites[1].ratePerM3PerKm * csites[1].distanceKm, 3),
                      formatNumber(cCrossExact.quantityM3, 0),
                      usd(cCrossExact.totalAtCrossover),
                    )}
                  </p>
                )}
                {cCrossRounded && cCrossRounded.exists && (
                  <p className="mt-1">{loc.classroomCrossoverRounded(formatNumber(cCrossRounded.quantityM3, 0))}</p>
                )}
                {(!cCrossExact || !cCrossExact.exists) && <p>{classroomNoCrossover()}</p>}
              </Callout>
              <Callout tone="warning" title={loc.d3Title}>
                <p>{loc.d3Body}</p>
              </Callout>
              {classroomChart.length > 0 && csites[0] && csites[1] && (
                <div className="h-72 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={classroomChart} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                      <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" />
                      <XAxis dataKey="qty" type="number" domain={[0, 60000]} ticks={[0, 5000, 10000, 15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000, 55000, 60000]} tick={{ fontSize: 12, fill: "#667085" }} label={{ value: loc.chartXClassroom, position: "insideBottom", offset: -4, fontSize: 12, fill: "#667085" }} />
                      <YAxis width={90} tick={{ fontSize: 12, fill: "#667085" }} tickFormatter={(v: number) => formatNumber(v)} label={{ value: loc.chartYClassroom, angle: -90, position: "insideLeft", fontSize: 12, fill: "#667085" }} />
                      <Tooltip formatter={(value: unknown, name: unknown) => [usd(Number(value)), String(name)]} />
                      <Legend />
                      <Line type="monotone" dataKey={csites[0].name} stroke="#172033" strokeWidth={2} dot={false} isAnimationActive={false} />
                      <Line type="monotone" dataKey={csites[1].name} stroke="#2855A6" strokeWidth={2} dot={false} isAnimationActive={false} />
                      {cCrossExact && cCrossExact.exists && (
                        <ReferenceLine x={cCrossExact.quantityM3} stroke="#2855A6" strokeDasharray="4 3" />
                      )}
                      {cCrossExact && cCrossExact.exists && (
                        <ReferenceDot
                          x={cCrossExact.quantityM3}
                          y={cCrossExact.totalAtCrossover}
                          r={5}
                          fill="#2855A6"
                          stroke="#FFFFFF"
                          strokeWidth={2}
                          label={{ value: loc.classroomMarker(formatNumber(cCrossExact.quantityM3, 0), usd(cCrossExact.totalAtCrossover)), position: "top", fontSize: 12, fill: "#2855A6" }}
                        />
                      )}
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
        <Card title={loc.sectionCTitle} subtitle={loc.sectionCSub}>
          {taxiErrors.length > 0 && (
            <div className="mb-4">
              <Callout tone="danger" title={t.academic.common.invalidInputs}>
                <ul className="list-disc ps-5">{taxiErrors.map((e, i) => (<li key={i}>{fieldErrorText(e.field, taxiFieldLabel(e.field), e.message)}</li>))}</ul>
              </Callout>
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-subsection text-ink">{loc.taxiFixedTitle}</h3>
              <div className="grid grid-cols-2 gap-3">
                <Field label={loc.taxiFields.garage}><NumberInput value={taxi.garageMonthly} min={0} onChange={(v) => updateTaxi({ garageMonthly: v })} ariaLabel={loc.taxiFields.garage} /></Field>
                <Field label={loc.taxiFields.insurance}><NumberInput value={taxi.insuranceYearly} min={0} onChange={(v) => updateTaxi({ insuranceYearly: v })} ariaLabel={loc.taxiFields.insurance} /></Field>
                <Field label={loc.taxiFields.depreciationYearly}><NumberInput value={taxi.depreciationYearly} min={0} onChange={(v) => updateTaxi({ depreciationYearly: v })} ariaLabel={loc.taxiFields.depreciationYearly} /></Field>
                <Field label={loc.taxiFields.annualKm}><NumberInput value={taxi.annualKm} min={0} step={1000} onChange={(v) => updateTaxi({ annualKm: v })} ariaLabel={loc.taxiFields.annualKm} /></Field>
                <Field label={loc.taxiFields.extraKm}><NumberInput value={taxi.extraKm} min={0} step={100} onChange={(v) => updateTaxi({ extraKm: v })} ariaLabel={loc.taxiFields.extraKm} /></Field>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-subsection text-ink">{loc.taxiVariableTitle}</h3>
              <div className="grid grid-cols-2 gap-3">
                <Field label={loc.taxiFields.gasoline}><NumberInput value={taxi.gasolinePerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ gasolinePerKm: v })} ariaLabel={loc.taxiFields.gasoline} /></Field>
                <Field label={loc.taxiFields.oil}><NumberInput value={taxi.oilPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ oilPerKm: v })} ariaLabel={loc.taxiFields.oil} /></Field>
                <Field label={loc.taxiFields.tires}><NumberInput value={taxi.tiresPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ tiresPerKm: v })} ariaLabel={loc.taxiFields.tires} /></Field>
                <Field label={loc.taxiFields.depreciationPerKm}><NumberInput value={taxi.depreciationPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ depreciationPerKm: v })} ariaLabel={loc.taxiFields.depreciationPerKm} /></Field>
                <Field label={loc.taxiFields.repairs}><NumberInput value={taxi.repairsPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ repairsPerKm: v })} ariaLabel={loc.taxiFields.repairs} /></Field>
                <Field label={loc.taxiFields.driver}><NumberInput value={taxi.driverPerKm} min={0} step={0.001} onChange={(v) => updateTaxi({ driverPerKm: v })} ariaLabel={loc.taxiFields.driver} /></Field>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label={loc.taxiKpis.fixedYear} value={le(taxiResult.fixed)} sub={loc.taxiKpis.fixedYearSub} tone="navy" />
            <Kpi label={loc.taxiKpis.costPerKmBoard} value={`${formatNumber(taxiResult.boardRate, 2)} LE`} sub={loc.taxiKpis.costPerKmBoardSub(formatNumber(taxiResult.componentRate, 3))} tone="gold" />
            <Kpi label={loc.taxiKpis.totalAtAnnual(formatNumber(taxi.annualKm))} value={le(taxiResult.total)} sub={loc.taxiKpis.totalAtAnnualSub(le(taxiResult.variable))} tone="teal" />
            <Kpi label={loc.taxiKpis.totalWithExtra(formatNumber(taxi.extraKm))} value={le(taxiResult.totalWithExtra)} sub={loc.taxiKpis.totalWithExtraSub(le(taxiResult.extraVariable))} tone="teal" />
          </div>
          <div className="mt-4">
            <DataTable
              headers={loc.taxiTable.headers}
              rows={[
                [loc.taxiTable.variableCost, le(taxiResult.variable), le(taxiResult.variableAtComponentRate)],
                [loc.taxiTable.totalCost, le(taxiResult.total), le(taxiResult.totalAtComponentRate)],
                [loc.taxiTable.costPerKmNormal, `${formatNumber(taxiResult.costPerKmNormal, 3)} LE`, `${formatNumber(taxiResult.costPerKmNormalAtComponentRate, 3)} LE`],
                [loc.taxiTable.costPerKmExtra, `${formatNumber(taxiResult.costPerKmWithExtra, 4)} LE`, `${formatNumber(taxiResult.costPerKmWithExtraAtComponentRate, 4)} LE`],
              ]}
              caption={loc.taxiTable.caption}
            />
          </div>
          <div className="mt-4">
            <Callout tone="warning" title={loc.discrepancyTitle}>
              <ul className="list-disc space-y-1 ps-5">
                <li>{loc.discrepancyRate(formatNumber(taxiResult.componentRate, 3))}</li>
                <li>{loc.discrepancySlip1}</li>
                <li>{loc.discrepancySlip2}</li>
                <li>{loc.discrepancySlip3}</li>
                <li>{loc.discrepancyDepreciation}</li>
              </ul>
              <p className="mt-2 font-semibold">{loc.boardVsCorrected}</p>
              <DataTable
                headers={loc.boardVsHeaders}
                rows={[
                  [loc.boardVsRows.variableCost, le(22400), le(22000)],
                  [loc.boardVsRows.totalCost, le(25300), le(24900)],
                  [loc.boardVsRows.extraVariable, le(898), le(880)],
                  [loc.boardVsRows.totalWithExtra, le(26196), le(25780)],
                ]}
              />
            </Callout>
          </div>
          <p className="mt-4 text-caption leading-relaxed text-muted">
            <strong className="text-ink">{loc.assumptionsTitle}:</strong> {loc.assumptionsBody}
          </p>
        </Card>
      </div>
    </>
  );
}
