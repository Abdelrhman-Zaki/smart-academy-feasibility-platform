"use client";
/**
 * Module 2 — Market Feasibility.
 * Evidence, not assertion. Market size is shown as a RANGE by definition,
 * never a single picked number. Competitor figures are never invented:
 * where no figure was verified, the platform says so. The demand model is
 * bottom-up: addressable → reachable → converted, with every step shown.
 */
import { useMemo, useState } from "react";
import {
  Badge,
  Callout,
  Card,
  DataTable,
  EvidenceBadge,
  Field,
  Kpi,
  NumberInput,
  PageHeader,
} from "@/components/ui";
import { useStudy } from "@/lib/store";
import { breakEven, fixedCostPerMonth } from "@/lib/engines/finance";
import { MARKET_SIZE_RANGE, MARKET_SOURCES } from "@/lib/data/baseline";
import { formatEGP, formatNumber } from "@/lib/types";

const SEGMENTS = [
  { id: "S1", name: "Secondary students", note: "Largest", need: "Exam revision, curriculum-mapped lessons", willingness: "Price-sensitive; parent pays", reach: "Mobile, Arabic-first, short video", focus: "MVP focus" },
  { id: "S2", name: "University students", note: "", need: "Skills, English, employability", willingness: "Moderate; instalments help", reach: "Mobile + laptop, bilingual", focus: "MVP focus" },
  { id: "S3", name: "Young professionals", note: "", need: "Career skills, certificates", willingness: "Highest per course", reach: "Evenings, laptop, LinkedIn", focus: "Margin opportunity in Year 2" },
  { id: "S4", name: "Schools / institutions", note: "", need: "Licensed content, reporting", willingness: "Contract, annual", reach: "Direct sales (future)", focus: "Not modelled in the Base case" },
];

const COMPETITORS = [
  { name: "Nafham", segment: "Egyptian school students", note: "Named in sourced reporting [S5][S6][S8]" },
  { name: "Edraak", segment: "Regional online learning", note: "Named in sourced reporting [S5][S6][S8]" },
  { name: "Noon Academy", segment: "Regional tutoring / revision", note: "Named in sourced reporting [S5][S6][S8]" },
  { name: "Almentor", segment: "Arabic professional learning", note: "Named in sourced reporting [S5][S6][S8]" },
  { name: "Orcas", segment: "Tutoring marketplace", note: "Acquired by Baims, Jan 2024 [S1][S8]" },
  { name: "iSchool", segment: "Coding for school students", note: "Named in sourced reporting [S8]" },
  { name: "El-Kheta", segment: "Egyptian-curriculum tutoring", note: "Named in sourced reporting [S8]" },
  { name: "Sprints.ai", segment: "Tech upskilling", note: "Raised USD 3m, Mar 2024 [S1]" },
  { name: "Eyouth", segment: "Youth skills / employability", note: "Named in sourced reporting [S8]" },
  { name: "EdVentures", segment: "EdTech investor (not an operator)", note: "Nahdet Misr's EdTech investor, 22 portfolio companies [S1]" },
];

const SWOT: { quadrant: string; tone: "teal" | "gold" | "navy" | "accent"; items: string[] }[] = [
  { quadrant: "Strengths", tone: "teal", items: ["Low marginal cost per additional paid enrolment; content reusable across cohorts."] },
  { quadrant: "Weaknesses", tone: "gold", items: ["No brand, no content library, no instructor network at launch; content production is the largest one-off cost."] },
  { quadrant: "Opportunities", tone: "navy", items: ["28.9m pre-university students; mobile internet 84m users; government digital-education push (Education 2.0, Egyptian Knowledge Bank)."] },
  { quadrant: "Threats", tone: "accent", items: ["Price sensitivity and EGP volatility; free / pirated content; large regional platforms; payment-fee and tax treatment unconfirmed (OD-05)."] },
];

const FORECASTERS = [
  { source: "IMARC — Egypt Online Education [S5]", definedAs: "Online education only", size: "USD 385.2m (2025)", forecast: "USD 2,711.8m by 2034; CAGR 23.49%", confidence: "Medium" },
  { source: "IMARC — Egypt EdTech [S6]", definedAs: "Broader EdTech (platforms, tools, services)", size: "USD 978.0m (2025)", forecast: "USD 2,538.7m by 2034; CAGR 10.85%", confidence: "Medium" },
  { source: "Ken Research via Arab Finance [S1]", definedAs: "Paid-learner EdTech revenue", size: "USD 875m (2025); 9m paid accounts", forecast: "From USD 441m (2020); 6.1m paid accounts (2020)", confidence: "Medium" },
  { source: "6Wresearch — Smart Learning [S7]", definedAs: "Smart learning (LMS, adaptive, classroom tech)", size: "USD 1,182m (2025)", forecast: "USD 2,128m by 2032; CAGR 12.5%", confidence: "Medium" },
];

export default function MarketPage() {
  const { study } = useStudy();
  const active =
    study.scenarios.find((s) => s.id === study.activeScenarioId) ?? study.scenarios[0];
  const inputs = active?.inputs;

  // Bottom-up demand model (local component state — a teaching model, not
  // a stored assumption). Defaults reproduce the 220 / month Year-1 figure.
  const [addressable, setAddressable] = useState(220_000);
  const [reachablePct, setReachablePct] = useState(10);
  const [conversionPct, setConversionPct] = useState(1);

  const demand = useMemo(() => {
    const reachable = addressable * (reachablePct / 100);
    const expected = reachable * (conversionPct / 100);
    return { reachable, expected };
  }, [addressable, reachablePct, conversionPct]);

  const fixed = inputs ? fixedCostPerMonth(inputs) : 0;
  const pricePoints = [900, 1200, 1500];

  return (
    <>
      <PageHeader
        eyebrow="Module 2 · Market Feasibility"
        title="Market Feasibility"
        description="Egypt's education market is large, young and increasingly online — but published market sizes disagree by a factor of three. This page reports the range, explains why, and derives demand bottom-up so no revenue figure ever rests on 'x% of the total market'."
        actions={<EvidenceBadge kind="evidence" />}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi label="Pre-university students" value="28.9m" sub="2024/25 enrolment · CAPMAS via Arab Finance [S1]" tone="teal" />
        <Kpi label="Internet use" value="74.6%" sub="2024 (World Bank [S3]); 72.2% in 2022/23 (MCIT [S2])" tone="teal" />
        <Kpi label="Mobile subscriptions" value="110.41m" sub="June 2024 · MCIT [S2]" tone="navy" />
        <Kpi label="Active mobile internet users" value="84.24m" sub="2024 · CAPMAS via SceneNow [S4]" tone="navy" />
        <Kpi label="Schools connected to internet" value="92.9%" sub="2024/25 · CAPMAS via Arab Finance [S1]" tone="green" />
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card
          title="Market size — the honest range"
          subtitle="Four forecasters, four definitions. The range is shown; no single size is quoted."
          action={<Badge tone="navy">USD {formatNumber(MARKET_SIZE_RANGE.lowUsdM)}m – {formatNumber(MARKET_SIZE_RANGE.highUsdM)}m</Badge>}
        >
          <DataTable
            headers={["Source", "Market defined as", "Size", "Forecast"]}
            rows={FORECASTERS.map((f) => [f.source, f.definedAs, f.size, f.forecast])}
            caption="The estimates differ because they define the market differently (online courses only vs all EdTech vs smart learning) and because all are commercial forecasts, not official statistics. All accessed 5 Dec 2026."
          />
          <p className="mt-3 text-[13px] leading-relaxed text-slate-custom">
            {MARKET_SIZE_RANGE.note} Smart Academy&apos;s revenue is therefore modelled bottom-up
            (enrolments × price), never as a share of any total-market figure.
          </p>
        </Card>

        <Card
          title="Bottom-up demand model"
          subtitle="Addressable → reachable → converted. A single 'expected demand' number with no derivation is a defect — every step is shown."
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Addressable students (chosen segments)" hint="Assumption: 0.76% of the sourced 28.9m pre-university population">
              <NumberInput value={addressable} onChange={(n) => setAddressable(Math.max(0, n))} min={0} ariaLabel="Addressable students in chosen segments" />
            </Field>
            <Field label="Reachable share (%)" hint="Assumption — via stated channels">
              <NumberInput value={reachablePct} onChange={(n) => setReachablePct(Math.max(0, Math.min(100, n)))} min={0} max={100} step={0.1} ariaLabel="Reachable share percent" />
            </Field>
            <Field label="Conversion to paid (%)" hint="Assumption — tested by Gate G-4 (waitlist experiment)">
              <NumberInput value={conversionPct} onChange={(n) => setConversionPct(Math.max(0, Math.min(100, n)))} min={0} max={100} step={0.1} ariaLabel="Conversion to paid percent" />
            </Field>
          </div>
          <div className="mt-4 space-y-1.5 rounded-md bg-navy-50 px-4 py-3 text-[14px]">
            <p>
              <span className="font-semibold text-navy">Step 1 — Addressable: </span>
              {formatNumber(addressable)} students <EvidenceBadge kind="assumption" />
            </p>
            <p>
              <span className="font-semibold text-navy">Step 2 — Reachable: </span>
              {formatNumber(addressable)} × {formatNumber(reachablePct, 1)}% ={" "}
              <strong>{formatNumber(demand.reachable, 1)}</strong> students
            </p>
            <p>
              <span className="font-semibold text-navy">Step 3 — Converted (expected paid enrolments / month): </span>
              {formatNumber(demand.reachable, 1)} × {formatNumber(conversionPct, 1)}% ={" "}
              <strong className="text-teal-700">{formatNumber(demand.expected, 1)}</strong>
            </p>
          </div>
          {inputs && (
            <p className="mt-3 text-[13px] text-slate-custom">
              The {active?.name ?? ""} scenario assumes {formatNumber(inputs.enrolmentsByYear[0] ?? 0)} paid
              enrolments / month in Year 1.{" "}
              {Math.abs(demand.expected - (inputs.enrolmentsByYear[0] ?? 0)) < 0.5
                ? "The demand model above reproduces that figure exactly at its defaults."
                : `The demand model above implies ${formatNumber(demand.expected, 1)} / month — change the inputs to test whether the scenario's enrolment assumption is reachable.`}
            </p>
          )}
        </Card>
      </div>

      <div className="mb-5">
        <Card title="Customer segments" subtitle="MVP focus: S1 + S2. S3 is the margin opportunity in Year 2; S4 is not modelled in the Base case.">
          <DataTable
            headers={["Segment", "Need", "Willingness to pay", "Reach", "Role"]}
            rows={SEGMENTS.map((s) => [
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
        <Card title="Competitor landscape" subtitle="Verified names only — observable dimensions, no invented figures">
          <DataTable
            headers={["Competitor", "Segment", "Revenue / price / enrolments"]}
            rows={COMPETITORS.map((c) => [c.name, c.segment, "Not verified — not shown"])}
            caption="No competitor's revenue, price list or enrolment count is stated anywhere in this study: none was verified from a primary source. Delivery mode, language and positioning are compared only where publicly stated; where a figure would otherwise appear, the platform flags it 'not verified'."
          />
          <p className="mt-3 text-[13px] leading-relaxed text-slate-custom">
            Positioning: curriculum-mapped, Arabic-first, mobile-first revision and skills learning at a mid-market
            price — below premium live-tutoring platforms, above free content.
          </p>
        </Card>

        <Card title="SWOT" subtitle="Blueprint §2.6">
          <div className="grid gap-3 sm:grid-cols-2">
            {SWOT.map((q) => (
              <div key={q.quadrant} className={`rounded-md border p-3 ${q.tone === "accent" ? "border-accent/30 bg-accent-100/50" : q.tone === "gold" ? "border-gold/40 bg-gold-100/50" : q.tone === "teal" ? "border-teal/30 bg-teal-100/60" : "border-line bg-navy-50"}`}>
                <p className="text-[13px] font-bold uppercase tracking-wide text-navy">{q.quadrant}</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-navy-700">
                  {q.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mb-5">
        <Card
          title="Pricing assumptions"
          subtitle="Price is the single most sensitive input — break-even below is computed live from the active scenario's fixed and variable costs"
        >
          <p className="text-[14px] leading-relaxed text-navy-700">
            Base price (illustrative): <strong>{inputs ? formatEGP(inputs.price) : "—"}</strong> per course
            enrolment. An optional <strong>{formatEGP(350)}/month</strong> subscription is specified in the
            simulator but excluded from Base revenue until its take-up is evidenced.{" "}
            <EvidenceBadge kind="assumption" />
          </p>
          {inputs && (
            <div className="mt-3">
              <DataTable
                headers={["Course price", "Variable cost / enrolment", "Break-even enrolments / mo", "Break-even revenue / mo"]}
                rows={pricePoints.map((p) => {
                  const vAtPrice = inputs.instructorShare + inputs.supportCost + inputs.paymentFeePct * p;
                  const be = breakEven(fixed, p, vAtPrice);
                  return [
                    formatEGP(p),
                    formatEGP(vAtPrice, 2),
                    be.defined ? `${formatNumber(be.continuous, 2)} → ${formatNumber(be.thresholdCeil)}` : "No break-even",
                    be.defined ? formatEGP(be.revenue) : "—",
                  ];
                })}
                caption="Break-even = fixed cost ÷ (price − variable cost). The payment fee is price-linked, so variable cost rises with price."
              />
            </div>
          )}
        </Card>
      </div>

      <Card title="Source register" subtitle="Every market fact carries its source, publication date and confidence. Accessed 5 Dec 2026.">
        <div className="space-y-4">
          {MARKET_SOURCES.map((s) => (
            <div key={s.id} className="border-b border-navy-100 pb-4 last:border-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="navy">{s.id}</Badge>
                <a href={s.url} target="_blank" rel="noreferrer" className="text-[14px] font-semibold text-teal-700 underline">
                  {s.title}
                </a>
                <Badge tone={s.confidence === "High" ? "green" : s.confidence === "Medium" ? "gold" : "neutral"}>
                  Confidence: {s.confidence}
                </Badge>
              </div>
              <p className="mt-1 text-[13px] text-slate-custom">
                {s.publisher} · {s.date}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-navy-700">{s.facts}</p>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Callout tone="info" title="Source limitations">
            Market definitions differ by source (online education only vs broader EdTech vs paid-learner EdTech vs
            smart learning); all are commercial forecasts, not official statistics. The only official figures used
            are CAPMAS enrolment/connectivity data, MCIT/NTRA subscription data and World Bank internet-use data.
            No competitor financials were verified — see the competitor table above.
          </Callout>
        </div>
      </Card>
    </>
  );
}
