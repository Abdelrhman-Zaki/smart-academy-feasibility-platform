"use client";
/**
 * Final Feasibility Report — Module 9 (Blueprint §5, §8 Mockup 11).
 *
 * Renders a frozen snapshot built by `buildReportSnapshot` — every value
 * comes from the live study state through the engines. "Export PDF" is
 * the browser print-to-PDF flow (print stylesheet in globals.css).
 *
 * The DRAFT indication is a clean banner in the cover section (and in
 * the print-only running header), never a diagonal overlay — the old
 * clipped rotated watermark is gone. The report renders in the selected
 * language (Arabic RTL / English LTR) and prints in it too: the
 * language selector below switches the app locale for the report view.
 * A table of contents anchors the fourteen sections.
 */
import { useMemo } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  DataTable,
  EvidenceBadge,
  Formula,
  FormulaTrace,
  Kpi,
  Ltr,
  PageHeader,
  Select,
} from "@/components/ui";
import { useStudy } from "@/lib/store";
import { useLocale } from "@/lib/i18n";
import { buildReportSnapshot } from "@/lib/report";
import type { ReportSnapshot } from "@/lib/report";
import type { ReactNode } from "react";
import type { ValidationGate } from "@/lib/types";

/** Left-aligned text table for assumption / source registers. */
function TextTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-border text-start">
            {headers.map((h, i) => (
              <th key={i} scope="col" className="px-3 py-2 ps-0 font-semibold text-ink-soft">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border align-top last:border-0">
              {r.map((c, j) => (
                <td key={j} className={`px-3 py-2 ps-0 ${j === 0 ? "whitespace-nowrap font-medium text-ink" : "text-ink-soft"}`}>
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

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="print-page mb-5 scroll-mt-20 rounded-lg border border-border bg-surface">
      <h2 className="border-b border-border px-5 py-3.5 text-section text-ink">{title}</h2>
      <div className="px-5 py-4 text-[14px] leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function ReportPage() {
  const { study, setStudy, exportJSON } = useStudy();
  const { t, locale, setLocale, formatNumber, formatCurrencyEGP, formatPercent, formatDate } = useLocale();
  const tr = t.riskReport.report;
  const trisk = t.riskReport.risk;
  const snapshot: ReportSnapshot = useMemo(
    () =>
      buildReportSnapshot(study, {
        locale,
        formatCurrencyEGP,
        formatNumber,
        formatPercent,
      }),
    [study, locale, formatCurrencyEGP, formatNumber, formatPercent],
  );
  const fin = snapshot.financial;
  const sched = snapshot.schedule;
  const loc = snapshot.location;
  const nonlin = snapshot.nonlinear;
  const inputs = snapshot.scenario.inputs;
  const fixedSplit = [
    [tr.fixedStaff, inputs.fixedStaff],
    [tr.fixedHosting, inputs.hosting],
    [tr.fixedMarketing, inputs.marketing],
    [tr.fixedAdmin, inputs.admin],
    [tr.fixedOther, inputs.otherFixed],
  ] as const;

  const setGate = (id: string, status: ValidationGate["status"]): void => {
    setStudy((s) => ({
      ...s,
      gates: s.gates.map((g) => (g.id === id ? { ...g, status } : g)),
    }));
  };

  const be = fin.breakEven;

  /**
   * Formulas keep Western digits and the Latin currency code EGP so
   * the bidi algorithm renders the term order correctly inside the
   * LTR <Formula> isolate: Arabic currency units ("ج.م.") and Eastern
   * Arabic numerals there shuffle the terms and operators (verified
   * by measurement — e.g. "180 + 44 + 3% × 1,200" rendered with the
   * "1,200 × 3%" term displaced). Egyptian financial documents
   * conventionally keep Western digits in formulas. Everywhere else
   * on the page the locale formatters apply.
   */
  const fmtNumLatn = (v: number, d = 0): string =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    }).format(v);
  const fmtEgpLatn = (v: number, d = 0): string => `EGP ${fmtNumLatn(v, d)}`;
  const fmtPctLatn = (v: number, d = 1): string => `${fmtNumLatn(v * 100, d)}%`;

  const paybackText = (months: number | null): string =>
    months === null ? tr.paybackNotRecovered : tr.paybackMonths(formatNumber(months, 2));

  const gateName = (g: ValidationGate): { name: string; description: string } =>
    (tr.gateNames as Record<string, { name: string; description: string }>)[g.id] ?? {
      name: g.name,
      description: g.description,
    };

  const gateStatusLabel = (status: ValidationGate["status"]): string =>
    status === "pending" ? tr.gatePending : status === "passed" ? tr.gatePassed : tr.gateAccepted;

  const bandLabel = (band: string): string =>
    band === "High" ? trisk.bandHigh : band === "Medium" ? trisk.bandMedium : trisk.bandLow;

  const confidenceLabel = (c: "Low" | "Medium" | "High"): string =>
    c === "High" ? trisk.bandHigh : c === "Medium" ? trisk.bandMedium : trisk.bandLow;

  /** Source-register confidence includes the "Medium-High" and
   *  "Low-Medium" grades used by the market sources (S1–S8). */
  const sourceConfidenceLabel = (c: string): string =>
    c === "High"
      ? trisk.bandHigh
      : c === "Medium"
        ? trisk.bandMedium
        : c === "Low"
          ? trisk.bandLow
          : c === "Medium-High"
            ? tr.confidenceMediumHigh
            : tr.confidenceLowMedium;

  const sectionIds = [
    "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11",
    "app-a", "app-b", "app-c",
  ];

  return (
    <>
      {/* Screen header — hidden in print; the print-only running header
          (below) and the cover band are the document's printed heading. */}
      <div className="no-print">
        <PageHeader
          eyebrow={tr.eyebrow}
          title={tr.title}
          description={tr.description}
          actions={
            <>
              <Button variant="secondary" onClick={exportJSON}>{tr.exportJson}</Button>
              <Button onClick={() => window.print()}>{tr.exportPdf}</Button>
            </>
          }
        />
      </div>

      {/* Report language — screen only. Switches the app locale, so the
          report and its printed PDF follow the language chosen here. */}
      <Card title={tr.languageTitle} subtitle={tr.languageHint} className="no-print mb-5">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tr.languageTitle}>
          <Button
            variant={locale === "ar" ? "primary" : "secondary"}
            onClick={() => setLocale("ar")}
          >
            {tr.languageArabic}
          </Button>
          <Button
            variant={locale === "en" ? "primary" : "secondary"}
            onClick={() => setLocale("en")}
          >
            {tr.languageEnglish}
          </Button>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">{tr.languageNote}</p>
      </Card>

      {/* Gate controls — screen only */}
      <Card
        title={tr.gatesTitle}
        subtitle={tr.gatesSubtitle}
        className="no-print mb-5"
      >
        <div className="grid gap-3 md:grid-cols-2">
          {study.gates.map((g) => {
            const names = gateName(g);
            return (
              <div key={g.id} className="flex items-start justify-between gap-3 rounded-md border border-border px-3 py-2.5">
                <div>
                  <p className="text-[13px] font-semibold text-ink">
                    <Ltr>{g.id}</Ltr> — {names.name}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-snug text-muted">{names.description}</p>
                </div>
                <Select
                  value={g.status}
                  onChange={(v) => setGate(g.id, v as ValidationGate["status"])}
                  options={[
                    { value: "pending", label: tr.gatePending },
                    { value: "passed", label: tr.gatePassed },
                    { value: "accepted", label: tr.gateAccepted },
                  ]}
                  ariaLabel={tr.gateStatusAria(g.id, names.name)}
                />
              </div>
            );
          })}
        </div>
        {snapshot.draft ? (
          <div className="mt-4">
            <Callout
              tone="warning"
              title={tr.draftCalloutTitle(snapshot.gatesTotal - snapshot.gatesPassed, snapshot.gatesTotal)}
            >
              {tr.draftCalloutBody}
            </Callout>
          </div>
        ) : (
          <div className="mt-4">
            <Callout tone="success" title={tr.completeCalloutTitle}>
              {tr.completeCalloutBody}
            </Callout>
          </div>
        )}
      </Card>

      {/* Table of contents — screen only */}
      <Card title={tr.tocTitle} subtitle={tr.tocHint} className="no-print mb-5">
        <ol className="grid gap-x-6 gap-y-1.5 md:grid-cols-2">
          {tr.tocSections.map((name, i) => (
            <li key={sectionIds[i]} className="text-[13px]">
              <a href={`#${sectionIds[i]}`} className="text-primary hover:underline">
                <span className="tnum font-semibold">{formatNumber(i + 1)}.</span> {name}
              </a>
            </li>
          ))}
        </ol>
      </Card>

      {/* Print-only running header */}
      <div className="print-only mb-4 border-b-2 border-primary pb-2">
        <p className="text-[13px] font-bold text-ink">{tr.printHeaderTitle}</p>
        <p className="text-[12px] text-muted">
          {tr.printHeaderSub(snapshot.scenario.name, formatDate(snapshot.generatedAt))}
          {snapshot.draft ? ` · ${tr.draftBannerTitle}` : ""}
        </p>
      </div>

      {/* ======================= REPORT BODY ======================= */}
      <div>
        {/* Cover / verdict */}
        <section id="cover" className="print-page mb-5 rounded-lg border border-border bg-surface">
          <div className="border-b border-border bg-primary px-5 py-5 text-white">
            <p className="text-[11px] font-semibold uppercase text-white/80 ltr:tracking-[0.16em]">{tr.printHeaderTitle}</p>
            <h1 className="mt-1 text-[24px] font-bold leading-tight">{tr.title}</h1>
            <p className="mt-1 text-[13px] text-white/70">
              {tr.coverMeta(snapshot.scenario.name, formatDate(snapshot.generatedAt), formatDate(snapshot.studyUpdatedAt))}
            </p>
          </div>
          <div className="px-5 py-4">
            {snapshot.draft ? (
              <div className="rounded-md border-2 border-danger-border bg-danger-bg px-4 py-3">
                <p className="text-[15px] font-bold text-danger">{tr.draftBannerTitle}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink">
                  {tr.draftBannerBody(snapshot.gatesTotal - snapshot.gatesPassed, snapshot.gatesTotal)}
                </p>
              </div>
            ) : (
              <Callout tone="success" title={tr.gatesCompleteBannerTitle}>
                {tr.gatesCompleteBannerBody}
              </Callout>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge tone="navy">{tr.recommendationBadge(tr.verdict)}</Badge>
              <Badge tone={snapshot.risks.highRisksComplete ? "green" : "accent"}>
                {snapshot.risks.highRisksComplete ? tr.riskGateBadgePassed : tr.riskGateBadgeBlocked}
              </Badge>
              <EvidenceBadge kind="assumption" />
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-ink">
              {tr.coverLead(
                snapshot.scenario.name,
                be.defined
                  ? tr.coverBeDefined(formatNumber(be.thresholdCeil ?? 0))
                  : tr.coverBeUndefined,
                formatCurrencyEGP(inputs.investment),
                paybackText(fin.paybackMonths),
                formatCurrencyEGP(fin.year1Profit),
              )}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Kpi label={tr.kpiInvestment} value={formatCurrencyEGP(inputs.investment)} sub={tr.kpiInvestmentSub} />
              <Kpi label={tr.kpiBreakEven} value={be.defined ? tr.perMonthShort(formatNumber(be.thresholdCeil ?? 0)) : "—"} tone="teal" sub={be.defined ? tr.kpiBreakEvenSub(formatNumber(be.continuous ?? 0, 2)) : (be.reason ?? "")} />
              <Kpi label={tr.kpiPayback} value={fin.paybackMonths !== null ? tr.monthsShort(formatNumber(fin.paybackMonths, 1)) : "—"} tone="teal" sub={tr.kpiPaybackSub} />
              <Kpi label={tr.kpiYear1Profit} value={formatCurrencyEGP(fin.year1Profit)} tone={fin.year1Profit >= 0 ? "green" : "accent"} sub={tr.kpiYear1ProfitSub(snapshot.scenario.name)} />
            </div>
          </div>
        </section>

        {/* Executive summary */}
        <Section id="s1" title={tr.section1Title}>
          <p>{tr.section1Body}</p>
          <div className="mt-4">
            <DataTable
              headers={[tr.colFinding, tr.colResult]}
              rows={[
                [tr.findingMarket, tr.findingMarketValue],
                [tr.findingTechnical, tr.findingTechnicalValue],
                [tr.findingOperational, tr.findingOperationalValue],
                [tr.findingFinancial, be.defined
                  ? tr.findingFinancialValue(formatNumber(be.thresholdCeil ?? 0), formatCurrencyEGP(fin.year1Profit), snapshot.scenario.name)
                  : tr.findingFinancialValueNone],
                [tr.findingSchedule, sched.valid
                  ? (sched.pert
                    ? tr.findingScheduleValue(formatNumber(sched.duration ?? 0), formatPercent(sched.pert.probability, 1))
                    : tr.findingSchedulePertNone)
                  : tr.findingScheduleValueNone],
                [tr.findingRisks, tr.findingRisksValue(snapshot.risks.byBand.High ?? 0, snapshot.risks.byBand.Medium ?? 0, snapshot.risks.byBand.Low ?? 0, snapshot.risks.highRisksComplete)],
              ]}
            />
          </div>
        </Section>

        {/* Business concept */}
        <Section id="s2" title={tr.section2Title}>
          <p>{tr.section2Body}</p>
          <p className="mt-3">{tr.section2Body2(formatCurrencyEGP(snapshot.investment.platformBudget.total))}</p>
        </Section>

        {/* Market findings */}
        <Section id="s3" title={tr.section3Title}>
          <p>{tr.section3Body(formatNumber(fin.enrolmentsYear1))}</p>
          <p className="mt-3 text-[13px] text-muted">{tr.section3Facts}</p>
        </Section>

        {/* Technical & operational */}
        <Section id="s4" title={tr.section4Title}>
          <p>{tr.section4Body}</p>
          <div className="mt-4">
            <DataTable
              headers={[tr.colFixedComponent, tr.colEgpPerMonth]}
              rows={[
                ...fixedSplit.map(([label, amount]) => [label, formatCurrencyEGP(amount)] as React.ReactNode[]),
                [tr.fixedTotal, formatCurrencyEGP(fin.fixedCost)],
              ]}
              caption={tr.fixedCaption}
            />
          </div>
        </Section>

        {/* Financial model */}
        <Section id="s5" title={tr.section5Title}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label={tr.kpiPrice} value={formatCurrencyEGP(fin.price)} sub={tr.kpiPriceSub} />
            <Kpi label={tr.kpiVariableCost} value={formatCurrencyEGP(fin.variableCost, 2)} tone="teal" sub={tr.kpiVariableCostSub(formatCurrencyEGP(fin.paymentFee, 2))} />
            <Kpi label={tr.kpiContribution} value={formatCurrencyEGP(fin.contribution, 2)} tone="teal" sub={tr.kpiContributionSub(formatPercent(fin.contributionMarginPct))} />
            <Kpi label={tr.kpiMonthlyProfit} value={formatCurrencyEGP(fin.monthlyProfit)} tone={fin.monthlyProfit >= 0 ? "green" : "accent"} sub={tr.kpiMonthlyProfitSub(formatNumber(fin.enrolmentsYear1))} />
          </div>
          <FormulaTrace
            formula={tr.formulaVariableCost}
            substitution={tr.formulaVariableCostSub(
              fmtEgpLatn(inputs.instructorShare),
              fmtEgpLatn(inputs.supportCost),
              fmtPctLatn(inputs.paymentFeePct, 1),
              fmtEgpLatn(inputs.price),
            )}
            result={tr.formulaVariableCostResult(fmtEgpLatn(fin.variableCost, 2))}
          />
          <FormulaTrace
            formula={tr.formulaBreakEven}
            substitution={be.defined
              ? tr.formulaBreakEvenSub(
                fmtEgpLatn(fin.fixedCost),
                fmtEgpLatn(fin.price),
                fmtEgpLatn(fin.variableCost, 2),
                fmtNumLatn(be.continuous ?? 0, 2),
              )
              : tr.formulaBreakEvenSubNone}
            result={be.defined
              ? tr.formulaBreakEvenResult(fmtNumLatn(be.thresholdCeil ?? 0), fmtEgpLatn(be.revenue ?? 0))
              : tr.formulaBreakEvenResultNone}
          />
          <FormulaTrace
            formula={tr.formulaRoi}
            substitution={tr.formulaRoiSub(fmtEgpLatn(fin.totalProfit3yr), fmtEgpLatn(inputs.investment))}
            result={tr.formulaRoiResult(fmtPctLatn(fin.netROI3yr), fmtPctLatn(fin.grossRatio3yr))}
            note={tr.formulaRoiNote}
          />
          <div className="mt-4">
            <DataTable
              headers={[tr.colYear, tr.colEnrolmentsPerMonth, tr.colRevenue, tr.colTotalCost, tr.colOperatingProfit, tr.colCumulativeProfit]}
              rows={[
                [tr.rowYear1, formatNumber(fin.enrolmentsYear1), formatCurrencyEGP(fin.year1Revenue), formatCurrencyEGP(fin.year1Revenue - fin.year1Profit), formatCurrencyEGP(fin.year1Profit), formatCurrencyEGP(fin.year1Profit)],
                [tr.rowYear2, formatNumber(inputs.enrolmentsByYear[1] ?? 0), formatCurrencyEGP(fin.year2Revenue), formatCurrencyEGP(fin.year2Revenue - fin.year2Profit), formatCurrencyEGP(fin.year2Profit), formatCurrencyEGP(fin.year1Profit + fin.year2Profit)],
                [tr.rowYear3, formatNumber(inputs.enrolmentsByYear[2] ?? 0), formatCurrencyEGP(fin.year3Revenue), formatCurrencyEGP(fin.year3Revenue - fin.year3Profit), formatCurrencyEGP(fin.year3Profit), formatCurrencyEGP(fin.totalProfit3yr)],
                [tr.row3YearTotal, "—", formatCurrencyEGP(fin.totalRevenue3yr), formatCurrencyEGP(fin.totalRevenue3yr - fin.totalProfit3yr), formatCurrencyEGP(fin.totalProfit3yr), formatCurrencyEGP(fin.totalProfit3yr)],
              ]}
              caption={tr.yearlyCaption}
            />
          </div>
          <p className="mt-3 text-[13px]">
            {tr.paybackParagraph(paybackText(fin.paybackMonths), formatCurrencyEGP(inputs.investment), formatCurrencyEGP(fin.pricePlus10DeltaProfit))}
          </p>
          <div className="mt-4">
            <DataTable
              headers={[tr.colInvestment, tr.colEgp, tr.colNote]}
              rows={[
                ...snapshot.investment.breakdown.map((b) => [b.label, formatCurrencyEGP(b.amount), b.note] as React.ReactNode[]),
                [tr.rowSubtotal, formatCurrencyEGP(snapshot.investment.subtotal), ""],
                [tr.rowContingency, formatCurrencyEGP(snapshot.investment.contingency), tr.rowContingencyNote],
                [tr.rowInvestmentTotal, formatCurrencyEGP(snapshot.investment.total), ""],
              ]}
            />
          </div>
          <p className="mt-3 text-[13px]">
            {tr.platformBudgetParagraph(
              formatCurrencyEGP(snapshot.investment.platformBudget.total),
              snapshot.investment.platformBudget.breakdown.map((b) => `${b.label.toLowerCase()} ${formatCurrencyEGP(b.amount)}`).join(", "),
            )}
          </p>
        </Section>

        {/* Scenario comparison */}
        <Section id="s6" title={tr.section6Title}>
          <DataTable
            headers={[tr.colScenario, tr.colPrice, tr.colVariableCost, tr.colFixedPerMonth, tr.colY1Enrolments, tr.colY1Profit, tr.col3yrProfit, tr.colPayback, tr.colNetRoi3yr, tr.colBreakEven]}
            rows={snapshot.scenarios.map((s) => [
              s.name,
              formatCurrencyEGP(s.price),
              formatCurrencyEGP(s.variableCost, 2),
              formatCurrencyEGP(s.fixedCost),
              formatNumber(s.enrolmentsYear1),
              formatCurrencyEGP(s.year1Profit),
              formatCurrencyEGP(s.totalProfit3yr),
              paybackText(s.paybackMonths),
              formatPercent(s.netROI3yr),
              s.breakEvenThreshold !== null ? tr.perMonthShort(formatNumber(s.breakEvenThreshold)) : "—",
            ])}
            caption={tr.scenarioCaption}
          />
          <p className="mt-3 text-[13px]">
            {tr.scenarioParagraph(
              formatNumber(snapshot.scenarios.find((s) => s.id === "conservative")?.enrolmentsYear1 ?? 0),
              formatNumber(snapshot.scenarios.find((s) => s.id === "base")?.enrolmentsYear1 ?? 0),
            )}
          </p>
        </Section>

        {/* Location */}
        <Section id="s7" title={tr.section7Title}>
          {loc ? (
            <>
              <p className="mb-3">{tr.locationIntro}</p>
              <DataTable
                headers={["", loc.sites[0]?.name ?? "Site A", loc.sites[1]?.name ?? "Site B"]}
                rows={[
                  [tr.colSetup, formatCurrencyEGP(loc.sites[0]?.setupCost ?? 0), formatCurrencyEGP(loc.sites[1]?.setupCost ?? 0)],
                  [tr.colRent, formatCurrencyEGP(loc.sites[0]?.rentMonthly ?? 0), formatCurrencyEGP(loc.sites[1]?.rentMonthly ?? 0)],
                  [tr.colSecurity, formatCurrencyEGP(loc.sites[0]?.securityMonthly ?? 0), formatCurrencyEGP(loc.sites[1]?.securityMonthly ?? 0)],
                  [tr.colOperating, formatCurrencyEGP(loc.sites[0]?.operatingMonthly ?? 0), formatCurrencyEGP(loc.sites[1]?.operatingMonthly ?? 0)],
                  [tr.colTransport, formatCurrencyEGP(loc.sites[0]?.transportMonthly ?? 0), formatCurrencyEGP(loc.sites[1]?.transportMonthly ?? 0)],
                  [tr.colMonthlyTotal, formatCurrencyEGP(loc.sites[0]?.monthlyTotal ?? 0), formatCurrencyEGP(loc.sites[1]?.monthlyTotal ?? 0)],
                  [tr.colPeriodTotal, formatCurrencyEGP(loc.sites[0]?.periodTotal ?? 0), formatCurrencyEGP(loc.sites[1]?.periodTotal ?? 0)],
                ]}
              />
              <p className="mt-3 text-[13px]">
                {tr.locationDifference(formatCurrencyEGP(loc.difference), loc.cheaperName, loc.crossoverNote)}
              </p>
              <h3 className="mb-2 mt-5 text-[14px] font-semibold text-ink">{tr.classroomHeading}</h3>
              <DataTable
                headers={["", "Site A", "Site B"]}
                rows={[
                  [tr.classroomFixed, <Ltr key="f">${formatNumber(loc.classroom.siteA.fixed)}</Ltr>, <Ltr key="f2">${formatNumber(loc.classroom.siteB.fixed)}</Ltr>],
                  [tr.classroomVariable, <Ltr key="v">${formatNumber(loc.classroom.siteA.variable)}</Ltr>, <Ltr key="v2">${formatNumber(loc.classroom.siteB.variable)}</Ltr>],
                  [tr.classroomTotal, <Ltr key="t">${formatNumber(loc.classroom.siteA.total)}</Ltr>, <Ltr key="t2">${formatNumber(loc.classroom.siteB.total)}</Ltr>],
                ]}
              />
              <p className="mt-3 text-[13px]">
                {tr.classroomParagraph(
                  loc.classroom.cheaperName,
                  `$${formatNumber(loc.classroom.difference)}`,
                  loc.classroom.crossoverM3 !== null ? `${formatNumber(loc.classroom.crossoverM3, 0)} m³` : tr.classroomCrossoverNone,
                  loc.classroom.roundedCrossoverM3 !== null
                    ? tr.classroomRounded(formatNumber(loc.classroom.roundedCrossoverM3, 0))
                    : "",
                  loc.classroom.boardCrossoverNote,
                )}
              </p>
              <h3 className="mb-2 mt-5 text-[14px] font-semibold text-ink">{tr.taxiHeading}</h3>
              <DataTable
                headers={["", tr.colValue]}
                rows={[
                  [tr.taxiFixed, <Ltr key="fixed">{`${formatNumber(loc.taxi.fixed)} LE`}</Ltr>],
                  [tr.taxiComponentRate, <Ltr key="comp">{`${formatNumber(loc.taxi.componentRate, 3)} LE/km`}</Ltr>],
                  [tr.taxiBoardRate, <Ltr key="board">{`${formatNumber(loc.taxi.boardRate, 2)} LE/km`}</Ltr>],
                  [tr.taxiVariable, <Ltr key="var">{`${formatNumber(loc.taxi.variable)} LE`}</Ltr>],
                  [tr.taxiTotal, <Ltr key="total">{`${formatNumber(loc.taxi.total)} LE`}</Ltr>],
                  [tr.taxiTotalExtra, <Ltr key="extra">{`${formatNumber(loc.taxi.totalWithExtra)} LE`}</Ltr>],
                  [tr.taxiCostPerKm, <Ltr key="cpk">{`${formatNumber(loc.taxi.costPerKmNormal, 3)} LE`}</Ltr>],
                  [tr.taxiCostPerKmExtra, <Ltr key="cpke">{`${formatNumber(loc.taxi.costPerKmWithExtra, 4)} LE`}</Ltr>],
                ]}
              />
              <div className="mt-3">
                <Callout tone="warning" title={tr.taxiDiscrepancyTitle}>
                  <ul className="mt-1 list-disc ps-5">
                    {loc.taxi.boardDiscrepancy.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </Callout>
              </div>
            </>
          ) : (
            <Callout tone="warning" title={tr.locationUnavailableTitle}>
              {tr.locationUnavailableBody}
            </Callout>
          )}
        </Section>

        {/* Schedule */}
        <Section id="s8" title={tr.section8Title}>
          {!sched.valid ? (
            <Callout tone="danger" title={tr.scheduleInvalidTitle}>
              <ul className="mt-1 list-disc ps-5">
                {sched.validationIssues.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </Callout>
          ) : (
            <>
              <p>
                {tr.scheduleIntro(
                  formatNumber(sched.duration ?? 0),
                  sched.criticalPaths.map((p) => p.join("–")).join(" · "),
                  sched.criticalPaths.length > 1,
                )}
              </p>
              <div className="mt-4">
                <DataTable
                  headers={[tr.colActivity, tr.colSlack, tr.colCritical]}
                  rows={sched.slacks.map((s) => [
                    <Ltr key={s.id}>{s.id}</Ltr>,
                    formatNumber(s.slack),
                    s.critical ? tr.criticalYes : tr.criticalNo,
                  ])}
                />
              </div>
              {sched.pert && (
                <>
                  <h3 className="mb-2 mt-5 text-[14px] font-semibold text-ink">{tr.pertHeading}</h3>
                  <p className="text-[13px]">
                    {tr.pertBody(
                      formatNumber(sched.pert.expected, 2),
                      sched.pert.criticalPath.join("–"),
                      formatNumber(sched.pert.variance, 2),
                      formatNumber(sched.pert.sigma, 2),
                      formatNumber(sched.pert.zScore, 2),
                      formatPercent(sched.pert.probability, 1),
                      sched.pert.multiPathWarning ? ` ${sched.pert.multiPathWarning}` : "",
                    )}
                  </p>
                </>
              )}
              {sched.crashing && (
                <>
                  <h3 className="mb-2 mt-5 text-[14px] font-semibold text-ink">{tr.crashingHeading}</h3>
                  <p className="text-[13px]">
                    {tr.crashingBody(
                      formatCurrencyEGP(sched.crashing.benefitPerDay),
                      formatNumber(sched.crashing.minimumDuration),
                      formatCurrencyEGP(sched.crashing.totalCostAtMinimum),
                      sched.crashing.cumulativeNetBenefitAtMinimum !== null
                        ? tr.crashingNetAtMinimum(formatCurrencyEGP(sched.crashing.cumulativeNetBenefitAtMinimum))
                        : "",
                      sched.crashing.economicOptimum
                        ? tr.crashingOptimum(
                          formatNumber(sched.crashing.economicOptimum.duration),
                          formatNumber(sched.crashing.economicOptimum.stepIndex),
                          formatCurrencyEGP(sched.crashing.economicOptimum.cumulativeNetBenefit),
                        )
                        : tr.crashingOptimumNone,
                      sched.crashing.stopRecommendation,
                    )}
                  </p>
                  <div className="mt-3">
                    <DataTable
                      headers={[tr.colStep, tr.colCrashed, tr.colDurationAfter, tr.colStepCost, tr.colCumulativeCost, tr.colNetBenefitStep]}
                      rows={sched.crashing.steps.map((s) => [
                        formatNumber(s.step),
                        <Ltr key={s.step}>{s.crashedActivityIds.join(" + ")}</Ltr>,
                        tr.daysShort(formatNumber(s.durationAfter)),
                        formatCurrencyEGP(s.stepCost),
                        formatCurrencyEGP(s.cumulativeCost),
                        s.netBenefitStep !== null ? formatCurrencyEGP(s.netBenefitStep) : "—",
                      ])}
                    />
                  </div>
                </>
              )}
              <h3 className="mb-2 mt-5 text-[14px] font-semibold text-ink">{tr.lecture4Heading}</h3>
              <p className="text-[13px]">
                {tr.lecture4Body(
                  sched.lecture4.netBenefitAtTechnicalMinimum !== null
                    ? `+$${formatNumber(sched.lecture4.netBenefitAtTechnicalMinimum)}`
                    : "—",
                )}
              </p>
            </>
          )}
        </Section>

        {/* Nonlinear */}
        <Section id="s9" title={tr.section9Title}>
          <p>
            {tr.nonlinearIntroLabel}{" "}
            <Formula>
              C(x) = {fmtNumLatn(nonlin.coeffs.c0)} + {fmtNumLatn(nonlin.coeffs.c1)}x + {fmtNumLatn(nonlin.coeffs.c2)}x² + {fmtNumLatn(nonlin.coeffs.c3)}x³
            </Formula>
            {tr.nonlinearIntroSuffix(formatNumber(nonlin.price))}
          </p>
          <div className="mt-4">
            <DataTable
              headers={[tr.colNonlinearResult, tr.colNonlinearValue]}
              rows={[
                [tr.nonlinearOptimum, nonlin.optimum ? formatNumber(nonlin.optimum.x, 2) : tr.nonlinearOptimumNone],
                [tr.nonlinearMaxProfit, nonlin.optimum ? formatNumber(nonlin.optimum.profit, 2) : "—"],
                [tr.nonlinearOptimumKind, nonlin.optimumKind],
                [tr.nonlinearSecondDerivative, nonlin.secondDerivativeProfitAtOptimum !== null ? formatNumber(nonlin.secondDerivativeProfitAtOptimum, 2) : "—"],
                [tr.nonlinearMinAvc, nonlin.minAVC ? tr.minAvcValue(formatNumber(nonlin.minAVC.minAVC, 2), formatNumber(nonlin.minAVC.x, 2)) : nonlin.minAVCReason],
                [tr.nonlinearTotalCostAtMinAvc, nonlin.totalCostAtMinAVC !== null ? formatNumber(nonlin.totalCostAtMinAVC, 2) : "—"],
                [tr.nonlinearBreakEvenVolumes, nonlin.breakEvenVolumes.length > 0 ? nonlin.breakEvenVolumes.map((v) => formatNumber(v, 2)).join(" · ") : tr.nonlinearBreakEvenNone],
                [tr.nonlinearShutdownLoss(formatNumber(nonlin.shutdownPrice), formatNumber(nonlin.shutdownVolume)), formatNumber(nonlin.shutdownLoss, 2)],
              ]}
            />
          </div>
          {nonlin.stationaryPoints.length > 0 && (
            <p className="mt-3 text-[13px]">
              {tr.stationaryPoints(
                nonlin.stationaryPoints.map((p) => tr.stationaryPoint(formatNumber(p.x, 2), p.classification, formatNumber(p.secondDerivativeProfit, 2))).join("; "),
                nonlin.rejectedRoots.length > 0
                  ? tr.rejectedRoots(nonlin.rejectedRoots.map((r) => formatNumber(r, 2)).join(", "))
                  : "",
              )}
            </p>
          )}
          {nonlin.notes.map((n) => (
            <p key={n} className="mt-2 text-[13px] text-muted">{n}</p>
          ))}
          <p className="mt-3 text-[13px] text-muted">{tr.e02Note}</p>
        </Section>

        {/* Risk */}
        <Section id="s10" title={tr.section10Title}>
          <p>
            {tr.riskIntro(
              snapshot.risks.total,
              snapshot.risks.byBand.High ?? 0,
              snapshot.risks.byBand.Medium ?? 0,
              snapshot.risks.byBand.Low ?? 0,
              formatNumber(snapshot.risks.averageScore, 1),
            )}
          </p>
          {snapshot.risks.highRisksComplete ? (
            <div className="mt-3">
              <Callout tone="success" title={tr.riskGatePassedTitle}>
                {tr.riskGatePassedBody}
              </Callout>
            </div>
          ) : (
            <div className="mt-3">
              <Callout tone="danger" title={tr.riskGateBlockedTitle}>
                <ul className="mt-1 list-disc ps-5">
                  {snapshot.risks.highRisksMissing.map((r) => (
                    <li key={r.id}><strong><Ltr>{r.id}</Ltr></strong> — {r.title}</li>
                  ))}
                </ul>
              </Callout>
            </div>
          )}
          <div className="mt-4">
            <TextTable
              headers={[tr.colRiskId, tr.colRiskTitle, tr.colRiskScore, tr.colRiskBand, tr.colRiskOwner, tr.colRiskMitigation]}
              rows={snapshot.risks.items
                .filter((r) => r.band !== "Low")
                .map((r) => [
                  <Ltr key={r.id}>{r.id}</Ltr>,
                  r.title,
                  <Ltr key={`${r.id}-score`} className="whitespace-nowrap">{`${r.probability} × ${r.impact} = ${r.score}`}</Ltr>,
                  bandLabel(r.band),
                  r.owner || "—",
                  r.mitigation || "—",
                ])}
            />
            <p className="mt-2 text-[12px] text-muted">{tr.riskLowNote}</p>
          </div>
        </Section>

        {/* Recommendation */}
        <Section id="s11" title={tr.section11Title}>
          <p>
            <strong className="text-ink">{tr.recommendationBadge(tr.verdict)}.</strong>{" "}
            {tr.recommendationBody(
              be.defined ? tr.recommendationBeDefined(formatNumber(be.thresholdCeil ?? 0)) : tr.recommendationBeUndefined,
              formatCurrencyEGP(inputs.investment),
              paybackText(fin.paybackMonths),
              paybackText(snapshot.scenarios.find((s) => s.id === "conservative")?.paybackMonths ?? null),
              formatCurrencyEGP(snapshot.scenarios.find((s) => s.id === "conservative")?.year1Profit ?? 0),
            )}
          </p>
          <div className="mt-4">
            <TextTable
              headers={[tr.colGate, tr.colRequirement, tr.colStatus]}
              rows={snapshot.gates.map((g) => {
                const names = gateName(g);
                return [
                  <Ltr key={g.id}>{g.id}</Ltr>,
                  `${names.name} — ${names.description}`,
                  gateStatusLabel(g.status),
                ];
              })}
            />
          </div>
        </Section>

        {/* Assumption register */}
        <Section id="app-a" title={tr.appendixATitle}>
          <p className="mb-3 text-[13px]">{tr.appendixAIntro}</p>
          <TextTable
            headers={[tr.colAssumptionId, tr.colAssumption, tr.colAssumptionValue, tr.colConfidence, tr.colValidatedBy, tr.colStatus]}
            rows={snapshot.assumptions.map((a) => [
              <Ltr key={a.id}>{a.id}</Ltr>,
              a.assumption,
              a.value,
              confidenceLabel(a.confidence),
              a.validatedBy,
              a.status,
            ])}
          />
        </Section>

        {/* Sources */}
        <Section id="app-b" title={tr.appendixBTitle}>
          <TextTable
            headers={[tr.colSourceId, tr.colSource, tr.colSourceDate, tr.colConfidence, tr.colSourceFacts]}
            rows={snapshot.sources.map((s) => [
              <Ltr key={s.id}>{s.id}</Ltr>,
              <span key={s.id}>
                <a href={s.url} target="_blank" rel="noreferrer" className="font-medium text-teal-700 underline">
                  {s.title}
                </a>{" "}
                — {s.publisher}
              </span>,
              <Ltr key={`${s.id}-date`} className="whitespace-nowrap">{s.date}</Ltr>,
              sourceConfidenceLabel(s.confidence),
              s.facts,
            ])}
          />
          <p className="mt-3 text-[13px] text-muted">{tr.appendixBNote}</p>
        </Section>

        {/* Validation status */}
        <Section id="app-c" title={tr.appendixCTitle}>
          <p>
            {tr.appendixCBody(
              formatDate(snapshot.generatedAt),
              formatDate(snapshot.studyUpdatedAt),
              snapshot.gatesPassed,
              snapshot.gatesTotal,
              snapshot.risks.highRisksComplete ? tr.riskGatePassedWord : tr.riskGateBlockedWord,
              snapshot.draft ? tr.appendixCDraft : tr.appendixCComplete,
            )}
          </p>
          <p className="mt-3 text-[13px] text-muted">{tr.appendixCNote}</p>
        </Section>
      </div>

      {/* Print-only footer */}
      <div className="print-only mt-4 border-t border-border pt-2 text-[12px] text-muted">
        <p>
          {tr.printFooter(
            snapshot.scenario.name,
            formatDate(snapshot.generatedAt),
            snapshot.draft ? tr.printFooterDraft : tr.printFooterComplete,
          )}
        </p>
      </div>
    </>
  );
}
