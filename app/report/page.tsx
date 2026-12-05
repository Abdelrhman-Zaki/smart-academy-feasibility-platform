"use client";
/**
 * Final Feasibility Report — Module 9 (Blueprint §5, §8 Mockup 11).
 *
 * Renders a frozen snapshot built by `buildReportSnapshot` — every value
 * comes from the live study state through the engines. "Export PDF" is
 * the browser print-to-PDF flow (print stylesheet in globals.css).
 * The DRAFT watermark shows until all five validation gates are passed
 * or accepted by the owner; gate controls live on this page.
 */
import { useMemo } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  DataTable,
  EvidenceBadge,
  FormulaTrace,
  Kpi,
  PageHeader,
  Select,
} from "@/components/ui";
import { useStudy } from "@/lib/store";
import { buildReportSnapshot } from "@/lib/report";
import type { ReportSnapshot } from "@/lib/report";
import { formatEGP, formatNumber, formatPct } from "@/lib/types";
import type { ReactNode } from "react";
import type { ValidationGate } from "@/lib/types";

const GATE_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "passed", label: "Passed" },
  { value: "accepted", label: "Accepted by owner" },
];

function fmtDate(iso: string): ReactNode {
  const d = new Date(iso);
  const text = Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
  // Timestamps legitimately differ between the server render and client
  // hydration; suppressHydrationWarning is React's designed escape hatch
  // for exactly this case.
  return <span suppressHydrationWarning>{text}</span>;
}

function paybackText(months: number | null): string {
  if (months === null) return "Not recovered within 36 months";
  return `${formatNumber(months, 2)} months`;
}

/** Left-aligned text table for assumption / source registers. */
function TextTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-line text-left">
            {headers.map((h, i) => (
              <th key={i} scope="col" className="px-3 py-2 pl-0 font-semibold text-navy-700">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-navy-100 align-top last:border-0">
              {r.map((c, j) => (
                <td key={j} className={`px-3 py-2 pl-0 ${j === 0 ? "font-medium text-navy" : "text-navy-700"}`}>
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="print-page mb-5 rounded-lg border border-line bg-white shadow-[0_1px_2px_rgba(15,42,68,0.06)]">
      <h2 className="border-b border-line px-5 py-3.5 text-[16px] font-bold text-navy">{title}</h2>
      <div className="px-5 py-4 text-[14px] leading-relaxed text-navy-700">{children}</div>
    </section>
  );
}

export default function ReportPage() {
  const { study, setStudy, exportJSON } = useStudy();
  const snapshot: ReportSnapshot = useMemo(() => buildReportSnapshot(study), [study]);
  const fin = snapshot.financial;
  const sched = snapshot.schedule;
  const loc = snapshot.location;
  const nonlin = snapshot.nonlinear;
  const inputs = snapshot.scenario.inputs;
  const fixedSplit = [
    ["Staff salaries", inputs.fixedStaff],
    ["Hosting + LMS licences", inputs.hosting],
    ["Marketing", inputs.marketing],
    ["Administrative", inputs.admin],
    ["Other fixed", inputs.otherFixed],
  ] as const;

  const setGate = (id: string, status: ValidationGate["status"]): void => {
    setStudy((s) => ({
      ...s,
      gates: s.gates.map((g) => (g.id === id ? { ...g, status } : g)),
    }));
  };

  const be = fin.breakEven;

  return (
    <>
      <PageHeader
        eyebrow="Module 9 · Final Feasibility Report"
        title="Final Feasibility Report"
        description="A frozen snapshot of the current study. Figures are computed from the live assumption store at the moment this page renders — export the PDF to freeze them in a document."
        actions={
          <>
            <Button variant="secondary" onClick={exportJSON}>Export study (JSON)</Button>
            <Button onClick={() => window.print()}>Export PDF (print)</Button>
          </>
        }
      />

      {/* Gate controls — screen only */}
      <Card
        title="Validation gates — control the DRAFT watermark"
        subtitle="The watermark clears only when all five gates are passed or explicitly accepted by the owner. Accepting a gate is an owner decision, recorded here."
        className="no-print mb-5"
      >
        <div className="grid gap-3 md:grid-cols-2">
          {study.gates.map((g) => (
            <div key={g.id} className="flex items-start justify-between gap-3 rounded-md border border-line px-3 py-2.5">
              <div>
                <p className="text-[13px] font-semibold text-navy">{g.id} — {g.name}</p>
                <p className="mt-0.5 text-[12px] leading-snug text-slate-custom">{g.description}</p>
              </div>
              <Select
                value={g.status}
                onChange={(v) => setGate(g.id, v as ValidationGate["status"])}
                options={GATE_OPTIONS}
                ariaLabel={`Status of validation gate ${g.id} ${g.name}`}
              />
            </div>
          ))}
        </div>
        {snapshot.draft ? (
          <div className="mt-4">
            <Callout tone="warning" title={`DRAFT — ${snapshot.gatesTotal - snapshot.gatesPassed} of ${snapshot.gatesTotal} validation gates still pending.`}>
              The report below carries the DRAFT — ASSUMPTIONS UNVALIDATED watermark. It clears only when every gate is passed or accepted.
            </Callout>
          </div>
        ) : (
          <div className="mt-4">
            <Callout tone="success" title="Validation gates complete — the DRAFT watermark is cleared.">
              All five gates are passed or accepted by the owner. This does not prove commercial success: the recommendation remains conditional on the assumptions listed in the appendix.
            </Callout>
          </div>
        )}
      </Card>

      {/* Print-only running header */}
      <div className="print-only mb-4 border-b-2 border-navy pb-2">
        <p className="text-[13px] font-bold text-navy">SMART ACADEMY — FEASIBILITY STUDY REPORT · Blueprint v1.1</p>
        <p className="text-[12px] text-slate-custom">
          Snapshot: {snapshot.scenario.name} scenario · Generated {fmtDate(snapshot.generatedAt)} · Figures frozen at export
        </p>
      </div>

      {/* ======================= REPORT BODY ======================= */}
      <div className="relative">
        {snapshot.draft && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex select-none items-start justify-center overflow-hidden"
          >
            <span className="mt-[420px] -rotate-[24deg] whitespace-nowrap text-[44px] font-bold text-accent opacity-[0.07]">
              DRAFT — ASSUMPTIONS UNVALIDATED
            </span>
          </div>
        )}

        {/* Cover / verdict */}
        <section className="print-page mb-5 rounded-lg border border-line bg-white shadow-[0_1px_2px_rgba(15,42,68,0.06)]">
          <div className="border-b border-line bg-navy px-5 py-5 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-200">Smart Academy — Interactive Feasibility Study Platform</p>
            <h1 className="mt-1 text-[24px] font-bold leading-tight">Feasibility Study Report</h1>
            <p className="mt-1 text-[13px] text-white/70">
              Snapshot: {snapshot.scenario.name} scenario · Generated {fmtDate(snapshot.generatedAt)} ·
              Study last updated {fmtDate(snapshot.studyUpdatedAt)} · Figures frozen at export
            </p>
          </div>
          <div className="px-5 py-4">
            {snapshot.draft ? (
              <div className="rounded-md border-2 border-accent bg-accent-100 px-4 py-3">
                <p className="text-[15px] font-bold text-accent">DRAFT — ASSUMPTIONS UNVALIDATED</p>
                <p className="mt-1 text-[13px] leading-relaxed text-navy">
                  This report is a draft. {snapshot.gatesTotal - snapshot.gatesPassed} of {snapshot.gatesTotal} validation
                  gates are still pending; no investment decision should be taken until they pass or are explicitly
                  accepted by the owner. The recommendation below is conditional, not proven commercial success.
                </p>
              </div>
            ) : (
              <Callout tone="success" title="Validation gates complete — DRAFT watermark cleared.">
                All five gates passed or were accepted by the owner. The recommendation remains conditional on the
                assumptions in the appendix.
              </Callout>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge tone="navy">Recommendation: {snapshot.verdict}</Badge>
              <Badge tone={snapshot.risks.highRisksComplete ? "green" : "accent"}>
                Risk gate: {snapshot.risks.highRisksComplete ? "all high risks owned + mitigated" : "high risks incomplete"}
              </Badge>
              <EvidenceBadge kind="assumption" />
            </div>
            <p className="mt-4 text-[14px] leading-relaxed text-navy-700">
              On the {snapshot.scenario.name} assumptions the business breaks even at{" "}
              <strong className="text-navy">
                {be.defined ? `${be.thresholdCeil} paid enrolments per month` : "no break-even volume (see § Financial model)"}
              </strong>
              , recovers the {formatEGP(inputs.investment)} business investment in{" "}
              <strong className="text-navy">{paybackText(fin.paybackMonths)}</strong>, and earns{" "}
              <strong className="text-navy">{formatEGP(fin.year1Profit)}</strong> operating profit in Year 1
              (pre-tax, pre-depreciation). The business case stands or falls on enrolment — which is precisely what
              the demand experiment (Gate G-4) exists to test.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Kpi label="Business investment I₀" value={formatEGP(inputs.investment)} sub="Platform budget kept separate" />
              <Kpi label="Break-even (operational)" value={be.defined ? `${be.thresholdCeil} / mo` : "—"} tone="teal" sub={be.defined ? `Continuous ${formatNumber(be.continuous ?? 0, 2)}` : be.reason ?? ""} />
              <Kpi label="Payback period" value={fin.paybackMonths !== null ? `${formatNumber(fin.paybackMonths, 1)} mo` : "—"} tone="teal" sub="Formula-driven, monthly cash flow" />
              <Kpi label="Year-1 operating profit" value={formatEGP(fin.year1Profit)} tone={fin.year1Profit >= 0 ? "green" : "accent"} sub={`${snapshot.scenario.name} scenario`} />
            </div>
          </div>
        </section>

        {/* Executive summary */}
        <Section title="1 · Executive summary">
          <p>
            Smart Academy is a proposed Egyptian online-education business. This report evaluates whether launching
            and operating it is financially, commercially, technically and operationally viable, using the live
            assumption store of the Feasibility Study Platform. Every figure in this report was computed from the
            assumptions listed in the appendix — change an assumption and the report changes with it.
          </p>
          <div className="mt-4">
            <DataTable
              headers={["Finding", "Result"]}
              rows={[
                ["Market", "Large and growing; estimates range USD 309m–1,182m by definition — the range is shown, never a single picked number"],
                ["Technical", "Feasible; commodity stack; calculation correctness is the risk"],
                ["Operational", "Feasible at a small core team with contracted instructors"],
                ["Financial", be.defined ? `Break-even ${be.thresholdCeil} paid enrolments/mo; Year-1 operating profit ${formatEGP(fin.year1Profit)} (${snapshot.scenario.name})` : "No break-even volume — contribution is not positive"],
                ["Schedule", sched.valid ? `Build ${sched.duration} working days; ${sched.pert ? `${formatPct(sched.pert.probability, 1)} chance within 75 days` : "PERT unavailable"}` : "Schedule invalid — see § Schedule"],
                ["Risks", `${snapshot.risks.byBand.High} High, ${snapshot.risks.byBand.Medium} Medium, ${snapshot.risks.byBand.Low} Low — ${snapshot.risks.highRisksComplete ? "all high risks owned and mitigated" : "high-risk gate NOT passed"}`],
              ]}
            />
          </div>
        </Section>

        {/* Business concept */}
        <Section title="2 · Business concept">
          <p>
            Smart Academy proposes online educational courses for the Egyptian market, with an optional blended
            physical centre (evaluated separately in § Location — the online-only business never inherits the
            optional centre&apos;s costs). Revenue is course fees per paid enrolment; costs are instructor shares,
            support and materials, a payment-processing fee linked to price, and fixed monthly operating costs.
            The business launches on an existing hosted LMS — the subscription sits inside fixed cost, so no LMS
            capital expenditure is included. If a custom LMS were required, it would be a separate capital line,
            not silently folded into the platform budget.
          </p>
          <p className="mt-3">
            The feasibility platform itself — this application — is a separate product with its own budget of{" "}
            {formatEGP(snapshot.investment.platformBudget.total)}. Its cost is excluded from every business ROI and
            payback figure in this report.
          </p>
        </Section>

        {/* Market findings */}
        <Section title="3 · Market findings">
          <p>
            Market size estimates differ by definition (online education only, broader EdTech, smart learning), so
            the report shows the range across sources S5–S7: <strong className="text-navy">USD 309m–1,182m</strong>.
            Demand is modelled bottom-up: addressable target population → reachable share → conversion rate →
            expected paid enrolments. The Year-1 assumption of {formatNumber(fin.enrolmentsYear1)} paid enrolments
            per month is an <strong className="text-navy">illustrative assumption</strong> (A-04, confidence Low),
            not a derived result — it is validated only by the demand experiment (Gate G-4). No competitor revenue,
            prices or enrolment statistics are fabricated anywhere in this study; the source register is in § Sources.
          </p>
          <p className="mt-3 text-[13px] text-slate-custom">
            Sourced facts: 28.9m pre-university students 2024/25 (CAPMAS, S1); 74.6% internet users in 2024
            (World Bank, S3); 113.19m mobile lines and 84.24m active mobile internet users (CAPMAS, S4).
          </p>
        </Section>

        {/* Technical & operational */}
        <Section title="4 · Technical & operational analysis">
          <p>
            The technical stack is commodity (hosted LMS, recording studio, standard hosting) and feasible. The
            operating model is a small core team plus contracted instructors; personnel cost is the staff-salaries
            line inside fixed cost. Course production, instructor onboarding, student onboarding, support escalation
            and payment administration / refunds are specified as workflows with a responsible role and a failure
            point each in the Technical &amp; Ops module.
          </p>
          <div className="mt-4">
            <DataTable
              headers={["Fixed-cost component", "EGP / month"]}
              rows={[
                ...fixedSplit.map(([label, amount]) => [label, formatEGP(amount)] as React.ReactNode[]),
                ["Total fixed cost F", formatEGP(fin.fixedCost)],
              ]}
              caption="Fixed-cost split — an illustrative split of the approved monthly total (A-03)."
            />
          </div>
        </Section>

        {/* Financial model */}
        <Section title="5 · Financial model">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label="Course price" value={formatEGP(fin.price)} sub="per paid enrolment" />
            <Kpi label="Variable cost / enrolment" value={formatEGP(fin.variableCost, 2)} tone="teal" sub={`incl. fee ${formatEGP(fin.paymentFee, 2)}`} />
            <Kpi label="Contribution / enrolment" value={formatEGP(fin.contribution, 2)} tone="teal" sub={`Margin ${formatPct(fin.contributionMarginPct)}`} />
            <Kpi label="Monthly profit (Year-1 vol.)" value={formatEGP(fin.monthlyProfit)} tone={fin.monthlyProfit >= 0 ? "green" : "accent"} sub={`at ${formatNumber(fin.enrolmentsYear1)} enrolments/mo`} />
          </div>
          <FormulaTrace
            formula="Variable cost per enrolment: v = instructor share + support + fee % × price"
            substitution={`${formatEGP(inputs.instructorShare)} + ${formatEGP(inputs.supportCost)} + ${formatPct(inputs.paymentFeePct, 1)} × ${formatEGP(inputs.price)}`}
            result={`${formatEGP(fin.variableCost, 2)} per enrolment (fee follows price dynamically)`}
          />
          <FormulaTrace
            formula="Break-even: BEP = F / (price − v)"
            substitution={be.defined
              ? `${formatEGP(fin.fixedCost)} / (${formatEGP(fin.price)} − ${formatEGP(fin.variableCost, 2)}) = ${formatNumber(be.continuous ?? 0, 2)}`
              : "Contribution is not positive — no break-even volume exists."}
            result={be.defined
              ? `${be.thresholdCeil} paid enrolments/month (operational threshold); break-even revenue ${formatEGP(be.revenue ?? 0)}`
              : (be.reason ?? "Undefined")}
          />
          <FormulaTrace
            formula="Simple net ROI (3-year): (3-yr operating profit − I₀) / I₀"
            substitution={`(${formatEGP(fin.totalProfit3yr)} − ${formatEGP(inputs.investment)}) / ${formatEGP(inputs.investment)}`}
            result={`${formatPct(fin.netROI3yr)} net ROI · gross ratio ${formatPct(fin.grossRatio3yr)} (shown separately, never quoted as ROI)`}
            note="Operating profit is pre-tax, pre-depreciation — it is never labelled “net profit”."
          />
          <div className="mt-4">
            <DataTable
              headers={["Year", "Enrolments / mo", "Revenue", "Total cost", "Operating profit", "Cumulative profit"]}
              rows={[
                ["Year 1", formatNumber(fin.enrolmentsYear1), formatEGP(fin.year1Revenue), formatEGP(fin.year1Revenue - fin.year1Profit), formatEGP(fin.year1Profit), formatEGP(fin.year1Profit)],
                ["Year 2", formatNumber(inputs.enrolmentsByYear[1] ?? 0), "—", "—", formatEGP(fin.year2Profit), formatEGP(fin.year1Profit + fin.year2Profit)],
                ["Year 3", formatNumber(inputs.enrolmentsByYear[2] ?? 0), "—", "—", formatEGP(fin.year3Profit), formatEGP(fin.totalProfit3yr)],
                ["3-year total", "—", formatEGP(fin.totalRevenue3yr), formatEGP(fin.totalRevenue3yr - fin.totalProfit3yr), formatEGP(fin.totalProfit3yr), formatEGP(fin.totalProfit3yr)],
              ]}
              caption="Yearly summary aggregated from the 36-month cash flow (single source of truth). Year-1 unit cost at Year-1 volume: unit cost is shown as “—” at zero volume, never as Infinity."
            />
          </div>
          <p className="mt-3 text-[13px]">
            Payback: <strong className="text-navy">{paybackText(fin.paybackMonths)}</strong> — Month 0 is the{" "}
            {formatEGP(inputs.investment)} outflow; the payback month is the first month whose cumulative cash turns
            non-negative, interpolated within that month. Sensitivity: a +10% price move changes Year-1 operating
            profit by <strong className="text-navy">{formatEGP(fin.pricePlus10DeltaProfit)}</strong> (the payment
            fee follows the price, so the variable cost moves with it).
          </p>
          <div className="mt-4">
            <DataTable
              headers={["Business investment I₀", "EGP", "Note"]}
              rows={[
                ...snapshot.investment.breakdown.map((b) => [b.label, formatEGP(b.amount), b.note] as React.ReactNode[]),
                ["Subtotal", formatEGP(snapshot.investment.subtotal), ""],
                ["Contingency — 10% of subtotal", formatEGP(snapshot.investment.contingency), "A true 10%"],
                ["Total business investment I₀", formatEGP(snapshot.investment.total), ""],
              ]}
            />
          </div>
          <p className="mt-3 text-[13px]">
            Feasibility-platform build budget: <strong className="text-navy">{formatEGP(snapshot.investment.platformBudget.total)}</strong>{" "}
            ({snapshot.investment.platformBudget.breakdown.map((b) => `${b.label.toLowerCase()} ${formatEGP(b.amount)}`).join(", ")}) —{" "}
            <strong className="text-navy">separate from the business investment</strong> and excluded from every ROI
            and payback figure above.
          </p>
        </Section>

        {/* Scenario comparison */}
        <Section title="6 · Scenario comparison">
          <DataTable
            headers={["Scenario", "Price", "Variable cost", "Fixed / mo", "Y1 enrol. / mo", "Y1 profit", "3-yr profit", "Payback", "Net ROI 3-yr", "Break-even"]}
            rows={snapshot.scenarios.map((s) => [
              s.name,
              formatEGP(s.price),
              formatEGP(s.variableCost, 2),
              formatEGP(s.fixedCost),
              formatNumber(s.enrolmentsYear1),
              formatEGP(s.year1Profit),
              formatEGP(s.totalProfit3yr),
              paybackText(s.paybackMonths),
              formatPct(s.netROI3yr),
              s.breakEvenThreshold !== null ? `${s.breakEvenThreshold} / mo` : "—",
            ])}
            caption="Each scenario is a complete, independent assumption set. Editing one never modifies the others. Payback is formula-driven from the monthly cash flow in all three years."
          />
          <p className="mt-3 text-[13px]">
            The difference between the Conservative and Base outcomes is enrolment — roughly{" "}
            {formatNumber(snapshot.scenarios.find((s) => s.id === "conservative")?.enrolmentsYear1 ?? 0)} vs{" "}
            {formatNumber(snapshot.scenarios.find((s) => s.id === "base")?.enrolmentsYear1 ?? 0)} paid enrolments per month in Year 1 — which
            is precisely what the demand experiment (Gate G-4) exists to test.
          </p>
        </Section>

        {/* Location */}
        <Section title="7 · Location analysis">
          {loc ? (
            <>
              <p className="mb-3">
                Optional physical centre (12 months, EGP). The online-only business does not inherit these costs;
                the hybrid option is explicit.
              </p>
              <DataTable
                headers={["", loc.sites[0]?.name ?? "Site A", loc.sites[1]?.name ?? "Site B"]}
                rows={[
                  ["Setup (one-off)", formatEGP(loc.sites[0]?.setupCost ?? 0), formatEGP(loc.sites[1]?.setupCost ?? 0)],
                  ["Rent / month", formatEGP(loc.sites[0]?.rentMonthly ?? 0), formatEGP(loc.sites[1]?.rentMonthly ?? 0)],
                  ["Security / month", formatEGP(loc.sites[0]?.securityMonthly ?? 0), formatEGP(loc.sites[1]?.securityMonthly ?? 0)],
                  ["Operating / month", formatEGP(loc.sites[0]?.operatingMonthly ?? 0), formatEGP(loc.sites[1]?.operatingMonthly ?? 0)],
                  ["Transport / month", formatEGP(loc.sites[0]?.transportMonthly ?? 0), formatEGP(loc.sites[1]?.transportMonthly ?? 0)],
                  ["Monthly total", formatEGP(loc.sites[0]?.monthlyTotal ?? 0), formatEGP(loc.sites[1]?.monthlyTotal ?? 0)],
                  ["Period total (12 mo)", formatEGP(loc.sites[0]?.periodTotal ?? 0), formatEGP(loc.sites[1]?.periodTotal ?? 0)],
                ]}
              />
              <p className="mt-3 text-[13px]">
                Difference: <strong className="text-navy">{formatEGP(loc.difference)}</strong> in favour of{" "}
                <strong className="text-navy">{loc.cheaperName}</strong>. {loc.crossoverNote}
              </p>
              <h3 className="mb-2 mt-5 text-[14px] font-semibold text-navy">Lecture 6 classroom site selection (USD)</h3>
              <DataTable
                headers={["", "Site A", "Site B"]}
                rows={[
                  ["Fixed (setup + rent + security)", `$${formatNumber(loc.classroom.siteA.fixed)}`, `$${formatNumber(loc.classroom.siteB.fixed)}`],
                  ["Variable transport", `$${formatNumber(loc.classroom.siteA.variable)}`, `$${formatNumber(loc.classroom.siteB.variable)}`],
                  ["Total cost", `$${formatNumber(loc.classroom.siteA.total)}`, `$${formatNumber(loc.classroom.siteB.total)}`],
                ]}
              />
              <p className="mt-3 text-[13px]">
                Lowest cost: <strong className="text-navy">{loc.classroom.cheaperName}</strong> — saves{" "}
                <strong className="text-navy">${formatNumber(loc.classroom.difference)}</strong> at 50,000 m³. Crossover:{" "}
                <strong className="text-navy">
                  {loc.classroom.crossoverM3 !== null ? `${formatNumber(loc.classroom.crossoverM3, 0)} m³` : "none"}
                </strong>{" "}
                {loc.classroom.roundedCrossoverM3 !== null &&
                  `(${formatNumber(loc.classroom.roundedCrossoverM3, 0)} m³ with the lecturer's rounded coefficients 6.9 vs 4.9). `}
                {loc.classroom.boardCrossoverNote}
              </p>
              <h3 className="mb-2 mt-5 text-[14px] font-semibold text-navy">Lecture 6 taxi operating cost (LE)</h3>
              <DataTable
                headers={["", "Value"]}
                rows={[
                  ["Fixed cost / year", `${formatNumber(loc.taxi.fixed)} LE`],
                  ["Per-km rate (components sum)", `${formatNumber(loc.taxi.componentRate, 3)} LE/km`],
                  ["Per-km rate (board, truncated)", `${formatNumber(loc.taxi.boardRate, 2)} LE/km`],
                  ["Variable cost at 50,000 km", `${formatNumber(loc.taxi.variable)} LE`],
                  ["Total at 50,000 km (corrected)", `${formatNumber(loc.taxi.total)} LE`],
                  ["Total with extra 2,000 km (corrected)", `${formatNumber(loc.taxi.totalWithExtra)} LE`],
                  ["Cost / km (normal)", `${formatNumber(loc.taxi.costPerKmNormal, 3)} LE`],
                  ["Cost / km (with extra distance)", `${formatNumber(loc.taxi.costPerKmWithExtra, 4)} LE`],
                ]}
              />
              <div className="mt-3">
                <Callout tone="warning" title="Board arithmetic — discrepancy D4 (shown, never silently fixed).">
                  <ul className="mt-1 list-disc pl-5">
                    {loc.taxi.boardDiscrepancy.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </Callout>
              </div>
            </>
          ) : (
            <Callout tone="warning" title="Location comparison unavailable.">
              Two business sites and two classroom sites are required; the study currently has fewer. Restore the baseline to see this section.
            </Callout>
          )}
        </Section>

        {/* Schedule */}
        <Section title="8 · Project schedule — CPM, PERT, crashing">
          {!sched.valid ? (
            <Callout tone="danger" title="The activity set is invalid — no schedule can be computed.">
              <ul className="mt-1 list-disc pl-5">
                {sched.validationIssues.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </Callout>
          ) : (
            <>
              <p>
                Platform build: <strong className="text-navy">{sched.duration} working days</strong>. Critical path
                {sched.criticalPaths.length > 1 ? "s" : ""}:{" "}
                <strong className="text-navy">
                  {sched.criticalPaths.map((p) => p.join("–")).join(" · ")}
                </strong>
                . The backward pass uses LF = minimum LS of successors (the v1.1 fix).
              </p>
              <div className="mt-4">
                <DataTable
                  headers={["Activity", "Slack (days)", "Critical?"]}
                  rows={sched.slacks.map((s) => [s.id, formatNumber(s.slack), s.critical ? "Yes" : "No"])}
                />
              </div>
              {sched.pert && (
                <>
                  <h3 className="mb-2 mt-5 text-[14px] font-semibold text-navy">PERT</h3>
                  <p className="text-[13px]">
                    Expected duration <strong className="text-navy">{formatNumber(sched.pert.expected, 2)} days</strong>{" "}
                    (critical path {sched.pert.criticalPath.join("–")}), path variance{" "}
                    {formatNumber(sched.pert.variance, 2)}, σ = {formatNumber(sched.pert.sigma, 2)}. Z at 75 days ={" "}
                    {formatNumber(sched.pert.zScore, 2)}; probability of finishing by 75 days ={" "}
                    <strong className="text-navy">{formatPct(sched.pert.probability, 1)}</strong>.
                    {sched.pert.multiPathWarning ? ` ${sched.pert.multiPathWarning}` : ""}
                  </p>
                </>
              )}
              {sched.crashing && (
                <>
                  <h3 className="mb-2 mt-5 text-[14px] font-semibold text-navy">Economic time crashing</h3>
                  <p className="text-[13px]">
                    Benefit per day saved: <strong className="text-navy">{formatEGP(sched.crashing.benefitPerDay)} / day</strong>{" "}
                    (illustrative, owner-set — OD-09). Technical minimum:{" "}
                    <strong className="text-navy">{sched.crashing.minimumDuration} days</strong> at{" "}
                    +{formatEGP(sched.crashing.totalCostAtMinimum)} additional cost
                    {sched.crashing.cumulativeNetBenefitAtMinimum !== null &&
                      ` (net ${formatEGP(sched.crashing.cumulativeNetBenefitAtMinimum)})`}.{" "}
                    {sched.crashing.economicOptimum
                      ? `Economic optimum: ${sched.crashing.economicOptimum.duration} days (step ${sched.crashing.economicOptimum.stepIndex}, net +${formatEGP(sched.crashing.economicOptimum.cumulativeNetBenefit)}).`
                      : "No economic optimum is confirmed."}{" "}
                    {sched.crashing.stopRecommendation}
                  </p>
                  <div className="mt-3">
                    <DataTable
                      headers={["Step", "Crashed", "Duration after", "Step cost", "Cumulative cost", "Net benefit (step)"]}
                      rows={sched.crashing.steps.map((s) => [
                        String(s.step),
                        s.crashedActivityIds.join(" + "),
                        `${s.durationAfter} d`,
                        formatEGP(s.stepCost),
                        formatEGP(s.cumulativeCost),
                        s.netBenefitStep !== null ? formatEGP(s.netBenefitStep) : "—",
                      ])}
                    />
                  </div>
                </>
              )}
              <h3 className="mb-2 mt-5 text-[14px] font-semibold text-navy">Lecture 4 classroom crashing (finding E-01)</h3>
              <p className="text-[13px]">
                Classroom sequence 20 → 19 → 18 → 17 days (crash c $300, e $600, f $800; total benefit $3,000;
                net benefit <strong className="text-navy">+$1,300</strong>). The 17-day point is the{" "}
                <strong className="text-navy">economic stopping point</strong>, not the technical minimum: the network
                can reach <strong className="text-navy">15 days</strong> at +$4,000 total cost (net{" "}
                {sched.lecture4.netBenefitAtTechnicalMinimum !== null
                  ? `+$${formatNumber(sched.lecture4.netBenefitAtTechnicalMinimum)}`
                  : "—"}
                ), which is less than the +$1,300 at 17 days — so the economic optimum stays at 17 days. The
                workbook labels 17 days &ldquo;Minimum duration&rdquo;; the engine reports the true technical minimum
                separately and this report shows both.
              </p>
            </>
          )}
        </Section>

        {/* Nonlinear */}
        <Section title="9 · Nonlinear cost analysis (Lecture 5)">
          <p>
            Cost function C(x) = {nonlin.coeffs.c0} + {nonlin.coeffs.c1}x + {nonlin.coeffs.c2}x² + {nonlin.coeffs.c3}x³,
            market price Cm = {nonlin.price}, feasible domain x ≥ 0.
          </p>
          <div className="mt-4">
            <DataTable
              headers={["Result", "Value"]}
              rows={[
                ["Profit-maximising volume x*", nonlin.optimum ? formatNumber(nonlin.optimum.x, 2) : "No finite maximum"],
                ["Maximum profit", nonlin.optimum ? formatNumber(nonlin.optimum.profit, 2) : "—"],
                ["Optimum kind", nonlin.optimumKind],
                ["π″(x*) — second-derivative test", nonlin.secondDerivativeProfitAtOptimum !== null ? formatNumber(nonlin.secondDerivativeProfitAtOptimum, 2) : "—"],
                ["Minimum AVC (minimum acceptable price)", nonlin.minAVC ? `${formatNumber(nonlin.minAVC.minAVC, 2)} at x = ${formatNumber(nonlin.minAVC.x, 2)}` : nonlin.minAVCReason],
                ["Total cost at min-AVC volume", nonlin.totalCostAtMinAVC !== null ? formatNumber(nonlin.totalCostAtMinAVC, 2) : "—"],
                ["Break-even volumes", nonlin.breakEvenVolumes.length > 0 ? nonlin.breakEvenVolumes.map((v) => formatNumber(v, 2)).join(" · ") : "None in [0, 100]"],
                [`Loss at price ${nonlin.shutdownPrice}, x = ${nonlin.shutdownVolume}`, formatNumber(nonlin.shutdownLoss, 2)],
              ]}
            />
          </div>
          {nonlin.stationaryPoints.length > 0 && (
            <p className="mt-3 text-[13px]">
              Stationary points:{" "}
              {nonlin.stationaryPoints.map((p) => `x = ${formatNumber(p.x, 2)} (${p.classification}, π″ = ${formatNumber(p.secondDerivativeProfit, 2)})`).join("; ")}
              {nonlin.rejectedRoots.length > 0 &&
                `. Rejected root${nonlin.rejectedRoots.length > 1 ? "s" : ""} outside x ≥ 0: ${nonlin.rejectedRoots.map((r) => formatNumber(r, 2)).join(", ")}.`}
            </p>
          )}
          {nonlin.notes.map((n) => (
            <p key={n} className="mt-2 text-[13px] text-slate-custom">{n}</p>
          ))}
          <p className="mt-3 text-[13px] text-slate-custom">
            Note: the workbook&apos;s Nonlinear B23 mislabels C″(x*) = +10 as π″ (finding E-02). The correct
            second derivative of profit is π″(3) = −10, which is what this report uses for the maximum test.
          </p>
        </Section>

        {/* Risk */}
        <Section title="10 · Risk analysis">
          <p>
            {snapshot.risks.total} risks registered — {snapshot.risks.byBand.High} High,{" "}
            {snapshot.risks.byBand.Medium} Medium, {snapshot.risks.byBand.Low} Low; average score{" "}
            {formatNumber(snapshot.risks.averageScore, 1)}. Score = probability × impact (1–5 each); bands Low 1–6,
            Medium 8–12, High 15–25 (scores 7, 13, 14 cannot occur as P × I products).
          </p>
          {snapshot.risks.highRisksComplete ? (
            <div className="mt-3">
              <Callout tone="success" title="Risk gate passed — every high risk has an owner and a mitigation.">
                The risk section of this report can be declared ready.
              </Callout>
            </div>
          ) : (
            <div className="mt-3">
              <Callout tone="danger" title="Risk gate blocked — the following high risks lack an owner or a mitigation.">
                <ul className="mt-1 list-disc pl-5">
                  {snapshot.risks.highRisksMissing.map((r) => (
                    <li key={r.id}><strong>{r.id}</strong> — {r.title}</li>
                  ))}
                </ul>
              </Callout>
            </div>
          )}
          <div className="mt-4">
            <TextTable
              headers={["ID", "Risk", "P × I", "Band", "Owner", "Mitigation"]}
              rows={snapshot.risks.items
                .filter((r) => r.band !== "Low")
                .map((r) => [r.id, r.title, `${r.probability} × ${r.impact} = ${r.score}`, r.band, r.owner || "—", r.mitigation || "—"])}
            />
            <p className="mt-2 text-[12px] text-slate-custom">
              Low risks are listed in the Risk Analysis module; only Medium and High risks are reproduced here.
            </p>
          </div>
        </Section>

        {/* Recommendation */}
        <Section title="11 · Final recommendation">
          <p>
            <strong className="text-navy">Recommendation: {snapshot.verdict}.</strong> Proceed to the validation
            gates — and treat the underlying business as conditionally feasible, not proven. On the Base illustrative
            assumptions the business breaks even at {be.defined ? `${be.thresholdCeil} paid enrolments per month` : "no break-even volume"}{" "}
            and recovers the {formatEGP(inputs.investment)} investment in {paybackText(fin.paybackMonths)}. On
            Conservative assumptions payback stretches to{" "}
            {paybackText(snapshot.scenarios.find((s) => s.id === "conservative")?.paybackMonths ?? null)} and Year-1 profit falls to{" "}
            {formatEGP(snapshot.scenarios.find((s) => s.id === "conservative")?.year1Profit ?? 0)}. No investment decision should be taken until the
            five validation gates below pass or are explicitly accepted by the owner.
          </p>
          <div className="mt-4">
            <TextTable
              headers={["Gate", "Requirement", "Status"]}
              rows={snapshot.gates.map((g) => [g.id, `${g.name} — ${g.description}`, g.status === "pending" ? "Pending" : g.status === "passed" ? "Passed" : "Accepted by owner"])}
            />
          </div>
        </Section>

        {/* Assumption register */}
        <Section title="Appendix A · Assumption register">
          <p className="mb-3 text-[13px]">
            Every figure in this report traces to one of these assumptions or to a sourced fact in Appendix B.
            Confidence “Low” means the value is illustrative until its gate passes.
          </p>
          <TextTable
            headers={["ID", "Assumption", "Value", "Confidence", "Validated by", "Status"]}
            rows={snapshot.assumptions.map((a) => [a.id, a.assumption, a.value, a.confidence, a.validatedBy, a.status])}
          />
        </Section>

        {/* Sources */}
        <Section title="Appendix B · Sources & references">
          <TextTable
            headers={["ID", "Source", "Date", "Confidence", "Facts used"]}
            rows={snapshot.sources.map((s) => [
              s.id,
              <span key={s.id}>
                <a href={s.url} target="_blank" rel="noreferrer" className="font-medium text-teal-700 underline">
                  {s.title}
                </a>{" "}
                — {s.publisher}
              </span>,
              s.date,
              s.confidence,
              s.facts,
            ])}
          />
          <p className="mt-3 text-[13px] text-slate-custom">
            Market definitions differ by source (online education only vs broader EdTech vs paid-learner EdTech vs
            smart learning); this report shows the range, never a single picked number. Lecture exercises are
            transcribed from Project_Management_Lectures.pdf, Lecture_5.pdf and Lecture_6.pdf; board-arithmetic
            discrepancies D1–D6 are documented in Blueprint v1.1 §3.5, with corrected values used throughout.
          </p>
        </Section>

        {/* Validation status */}
        <Section title="Appendix C · Validation status">
          <p>
            Mathematical engines: pure TypeScript, tested independently of the UI (FIN / PM / LOC / NL suites;
            workbook parity checked). This snapshot was generated from the live study state at{" "}
            {fmtDate(snapshot.generatedAt)}; the study was last updated at {fmtDate(snapshot.studyUpdatedAt)}.
            Validation gates: {snapshot.gatesPassed} of {snapshot.gatesTotal} passed or accepted. Risk gate:{" "}
            {snapshot.risks.highRisksComplete ? "passed" : "blocked"}.{" "}
            {snapshot.draft
              ? "This document is a DRAFT — assumptions unvalidated."
              : "All gates passed or accepted — the DRAFT watermark is cleared, and the recommendation remains conditional on the assumptions in Appendix A."}
          </p>
          <p className="mt-3 text-[13px] text-slate-custom">
            Operating profit in this report is pre-tax and pre-depreciation. It is never labelled “net profit”.
            ROI is simple net ROI over the stated 3-year horizon, with the gross ratio shown separately.
          </p>
        </Section>
      </div>

      {/* Print-only footer */}
      <div className="print-only mt-4 border-t border-line pt-2 text-[12px] text-slate-custom">
        <p>
          Smart Academy — Feasibility Study Report · {snapshot.scenario.name} scenario · Generated {fmtDate(snapshot.generatedAt)} ·
          {snapshot.draft ? " DRAFT — ASSUMPTIONS UNVALIDATED" : " Validation gates complete"}
        </p>
      </div>
    </>
  );
}
