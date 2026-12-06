"use client";
/**
 * Module 2 — Market Feasibility (redesigned).
 * A research workspace, not an infographic: sourced facts with their
 * sources inspectable, the market size as a RANGE by definition, a
 * bottom-up demand model with every step shown, a competitor table
 * that says "not verified" once instead of ten times, and SWOT as
 * prose, not pastel boxes. Market facts are sourced (S1–S8); the
 * demand-model inputs are labelled assumptions.
 */
import { useMemo, useState } from "react";
import {
  Badge,
  Callout,
  Card,
  DataTable,
  EvidenceBadge,
  Field,
  NumberInput,
  PageHeader,
} from "@/components/ui";
import { Formula, Ltr } from "@/components/ui";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import { breakEven, fixedCostPerMonth } from "@/lib/engines/finance";
import { MARKET_SIZE_RANGE, MARKET_SOURCES } from "@/lib/data/baseline";

/** Simple table where text columns align to the start and numbers to the end. */
function PlainTable({ headers, rows, aligns }: {
  headers: string[];
  rows: React.ReactNode[][];
  aligns?: ("start" | "end")[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-table">
        <thead>
          <tr className="border-b border-border">
            {headers.map((h, i) => (
              <th key={i} scope="col" className={`px-3 py-2 font-semibold text-ink-soft ${i === 0 ? "ps-0" : ""} ${aligns?.[i] === "end" ? "text-end" : "text-start"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border align-top last:border-0 hover:bg-bg">
              {r.map((c, j) => (
                <td key={j} className={`px-3 py-2 ${j === 0 ? "ps-0 font-medium text-ink" : ""} ${aligns?.[j] === "end" ? "tnum text-end text-ink-soft" : "text-start text-ink-soft"}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function MarketPage() {
  const { study } = useStudy();
  const { t, formatNumber, formatCurrencyEGP } = useLocale();
  const m = t.business.market;
  const active =
    study.scenarios.find((s) => s.id === study.activeScenarioId) ?? study.scenarios[0];
  const inputs = active?.inputs;

  const [addressable, setAddressable] = useState(220_000);
  const [reachablePct, setReachablePct] = useState(10);
  const [conversionPct, setConversionPct] = useState(1);

  const demand = useMemo(() => {
    const reachable = addressable * (reachablePct / 100);
    const expected = reachable * (conversionPct / 100);
    return { reachable, expected };
  }, [addressable, reachablePct, conversionPct]);

  const names = t.business.scenarioNames;
  const scenarioDisplay = active
    ? active.id === "conservative" ? names.conservative : active.id === "base" ? names.base : active.id === "optimistic" ? names.optimistic : active.name
    : "";
  const confidenceText = (c: string) =>
    c === "High" ? m.confidenceHigh : c === "Medium-High" ? m.confidenceMediumHigh : c === "Medium" ? m.confidenceMedium : c === "Low-Medium" ? m.confidenceLowMedium : c;
  const fixed = inputs ? fixedCostPerMonth(inputs) : 0;
  const pricePoints = [900, 1200, 1500];

  const stats: { label: string; value: string; source: string }[] = [
    { label: m.statStudents, value: "28.9m", source: m.statStudentsSource },
    { label: m.statInternet, value: "74.6%", source: m.statInternetSource },
    { label: m.statMobileSubs, value: "110.41m", source: m.statMobileSubsSource },
    { label: m.statMobileInternet, value: "84.24m", source: m.statMobileInternetSource },
    { label: m.statSchools, value: "92.9%", source: m.statSchoolsSource },
  ];

  return (
    <>
      <PageHeader
        eyebrow={m.eyebrow}
        title={m.title}
        description={m.description}
        actions={<EvidenceBadge kind="evidence" />}
      />

      <div className="mb-5">
        <Card title={m.statsTitle} subtitle={m.statsSubtitle}>
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="border-s-2 border-s-primary ps-3">
                <dt className="text-label uppercase text-muted">{s.label}</dt>
                <dd className="tnum mt-0.5 text-[22px] font-bold leading-none text-ink">{s.value}</dd>
                <dd className="mt-1 text-caption text-muted">{s.source}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card
          className="min-w-0"
          title={m.rangeTitle}
          subtitle={m.rangeSubtitle}
          action={<Badge tone="navy">{m.rangeBadge(formatNumber(MARKET_SIZE_RANGE.lowUsdM), formatNumber(MARKET_SIZE_RANGE.highUsdM))}</Badge>}
        >
          <PlainTable
            headers={[m.rangeTableSource, m.rangeTableDefined, m.rangeTableSize, m.rangeTableForecast]}
            aligns={["start", "start", "end", "start"]}
            rows={m.forecasters.map((f) => [
              <Ltr key="s">{f.source}</Ltr>,
              f.definedAs,
              <Ltr key="z">{f.size}</Ltr>,
              <Ltr key="f">{f.forecast}</Ltr>,
            ])}
          />
          <p className="mt-3 text-caption text-muted">{m.rangeCaption}</p>
          <p className="mt-2 text-supporting leading-relaxed text-ink-soft">{m.rangeNote}</p>
        </Card>

        <Card title={m.demandTitle} subtitle={m.demandSubtitle} className="min-w-0">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={m.demandAddressable} hint={m.demandAddressableHint}>
              <NumberInput value={addressable} onChange={(n) => setAddressable(Math.max(0, n))} min={0} ariaLabel={m.demandAddressable} />
            </Field>
            <Field label={m.demandReachable} hint={m.demandReachableHint}>
              <NumberInput value={reachablePct} onChange={(n) => setReachablePct(Math.max(0, Math.min(100, n)))} min={0} max={100} step={0.1} ariaLabel={m.demandReachable} />
            </Field>
            <Field label={m.demandConversion} hint={m.demandConversionHint}>
              <NumberInput value={conversionPct} onChange={(n) => setConversionPct(Math.max(0, Math.min(100, n)))} min={0} max={100} step={0.1} ariaLabel={m.demandConversion} />
            </Field>
          </div>
          <div className="mt-4 space-y-1.5 rounded-md bg-primary-50 px-4 py-3 text-body">
            <p>
              <span className="font-semibold text-ink">{m.step1} </span>
              <span className="tnum">{formatNumber(addressable)}</span> {m.stepStudents}{" "}
              <EvidenceBadge kind="assumption" />
            </p>
            <p>
              <span className="font-semibold text-ink">{m.step2} </span>
              <Formula>
                {formatNumber(addressable)} × {formatNumber(reachablePct, 1)}% ={" "}
                <strong>{formatNumber(demand.reachable, 1)}</strong>
              </Formula>{" "}
              {m.stepStudents}
            </p>
            <p>
              <span className="font-semibold text-ink">{m.step3} </span>
              <Formula>
                {formatNumber(demand.reachable, 1)} × {formatNumber(conversionPct, 1)}% ={" "}
                <strong className="text-primary-700">{formatNumber(demand.expected, 1)}</strong>
              </Formula>
            </p>
          </div>
          {inputs && (
            <p className="mt-3 text-supporting text-muted">
              {Math.abs(demand.expected - (inputs.enrolmentsByYear[0] ?? 0)) < 0.5
                ? m.demandMatches(scenarioDisplay, formatNumber(inputs.enrolmentsByYear[0] ?? 0))
                : m.demandDiffers(scenarioDisplay, formatNumber(inputs.enrolmentsByYear[0] ?? 0), formatNumber(demand.expected, 1))}
            </p>
          )}
        </Card>
      </div>

      <div className="mb-5">
        <Card title={m.segmentsTitle} subtitle={m.segmentsSubtitle}>
          <PlainTable
            headers={[m.segmentHeader, m.segmentNeed, m.segmentWillingness, m.segmentReach, m.segmentRole]}
            rows={m.segments.map((s) => [
              `${s.id} — ${s.name}${s.note ? ` (${s.note})` : ""}`,
              s.need,
              s.willingness,
              s.reach,
              s.focus,
            ])}
          />
        </Card>
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title={m.competitorsTitle} subtitle={m.competitorsSubtitle} className="min-w-0">
          <PlainTable
            headers={[m.competitorHeader, m.competitorSegment, m.competitorFigures]}
            rows={m.competitors.map((c) => [
              <Ltr key="n">{c.name}</Ltr>,
              c.segment,
              c.note,
            ])}
          />
          <p className="mt-3 text-caption text-muted">{m.competitorCaption}</p>
          <p className="mt-2 text-supporting leading-relaxed text-ink-soft">{m.competitorPositioning}</p>
        </Card>

        <Card title={m.swotTitle} subtitle={m.swotSubtitle}>
          <dl className="space-y-4">
            {m.swot.map((q) => (
              <div key={q.quadrant} className="border-s-2 border-s-primary ps-3">
                <dt className="text-subsection font-semibold text-ink">{q.quadrant}</dt>
                {q.items.map((item) => (
                  <dd key={item} className="mt-1 text-body leading-relaxed text-ink-soft">{item}</dd>
                ))}
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <div className="mb-5">
        <Card title={m.pricingTitle} subtitle={m.pricingSubtitle}>
          <p className="text-body leading-relaxed text-ink-soft">
            {inputs ? m.pricingBody(formatCurrencyEGP(inputs.price)) : "—"}{" "}
            <EvidenceBadge kind="assumption" />
          </p>
          {inputs && (
            <div className="mt-3">
              <DataTable
                headers={[m.pricingPriceHeader, m.pricingVarHeader, m.pricingBeHeader, m.pricingBeRevenueHeader]}
                rows={pricePoints.map((p) => {
                  const vAtPrice = inputs.instructorShare + inputs.supportCost + inputs.paymentFeePct * p;
                  const be = breakEven(fixed, p, vAtPrice);
                  return [
                    <span key="p" className="whitespace-nowrap">{formatCurrencyEGP(p)}</span>,
                    <span key="v" className="whitespace-nowrap">{formatCurrencyEGP(vAtPrice, 2)}</span>,
                    be.defined ? <span key="b" className="whitespace-nowrap">{m.pricingContinuousNote(formatNumber(be.continuous, 2), formatNumber(be.thresholdCeil))}</span> : m.pricingNoBe,
                    be.defined ? <span key="r" className="whitespace-nowrap">{formatCurrencyEGP(be.revenue)}</span> : "—",
                  ];
                })}
                caption={m.pricingCaption}
              />
            </div>
          )}
        </Card>
      </div>

      <Card title={m.sourcesTitle} subtitle={m.sourcesSubtitle}>
        <div className="space-y-4">
          {MARKET_SOURCES.map((s) => (
            <div key={s.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="navy">{s.id}</Badge>
                <a href={s.url} target="_blank" rel="noreferrer" className="text-body font-semibold text-primary underline">
                  <Ltr>{s.title}</Ltr>
                </a>
                <Badge tone={s.confidence === "High" ? "green" : s.confidence === "Medium" ? "gold" : "neutral"}>
                  {m.confidenceLabel(confidenceText(s.confidence))}
                </Badge>
              </div>
              <p className="mt-1 text-supporting text-muted">
                <Ltr>{s.publisher} · {s.date}</Ltr>
              </p>
              <p className="mt-1 text-body leading-relaxed text-ink-soft">
                <Ltr>{s.facts}</Ltr>
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Callout tone="info" title={m.limitationsTitle}>{m.limitationsBody}</Callout>
        </div>
      </Card>
    </>
  );
}
