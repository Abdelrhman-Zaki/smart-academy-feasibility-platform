/**
 * Approved baseline (Blueprint v1.1, 5 Dec 2026).
 * Every figure here was verified against the v1.1 workbook and the lecture
 * PDFs. Illustrative assumptions are labelled as such in the UI; sourced
 * market facts carry their source IDs (S1–S8).
 */
import type {
  Activity,
  ClassroomSite,
  FinancialInputs,
  LocationSite,
  RiskItem,
  Scenario,
  StudyState,
  TaxiInputs,
  ValidationGate,
} from "@/lib/types";

export const STUDY_VERSION = 1;
export const STORAGE_KEY = "sa-feasibility-study-v1";

/* ------------------------------------------------------------------ */
/* Financial scenarios (Workbook: Inputs + Scenarios sheets)           */
/* Fixed-cost split is an ILLUSTRATIVE split of the approved totals:   */
/* Base/Conservative F = 96,000; Optimistic F = 102,000.               */
/* ------------------------------------------------------------------ */

function baseInputs(overrides: Partial<FinancialInputs>): FinancialInputs {
  return {
    price: 1200,
    instructorShare: 180,
    supportCost: 44,
    paymentFeePct: 0.03,
    fixedStaff: 54000,
    hosting: 18000,
    marketing: 14000,
    admin: 6000,
    otherFixed: 4000,
    investment: 825000,
    enrolmentsByYear: [220, 330, 462],
    subscriptionMonthly: 0,
    enrolmentMode: "yearly",
    rampStart: 220,
    monthlyGrowthPct: 0,
    ...overrides,
  };
}

export const BASELINE_SCENARIOS: Scenario[] = [
  {
    id: "conservative",
    name: "Conservative",
    inputs: baseInputs({
      price: 1100,
      enrolmentsByYear: [150, 195, 244],
    }),
  },
  {
    id: "base",
    name: "Base",
    inputs: baseInputs({}),
  },
  {
    id: "optimistic",
    name: "Optimistic",
    inputs: baseInputs({
      price: 1250,
      fixedStaff: 58000,
      marketing: 16000,
      enrolmentsByYear: [300, 480, 720],
    }),
  },
];

/** Business investment breakdown (Workbook: Investment sheet, §3.2). */
export const INVESTMENT_BREAKDOWN: { label: string; amount: number; note: string }[] = [
  { label: "Course content production (24 courses, studio)", amount: 360000, note: "Largest content risk; EGP 15,000 / course illustrative" },
  { label: "Instructor onboarding & QA", amount: 90000, note: "Recruitment, training, pilot review" },
  { label: "Brand, launch marketing assets", amount: 110000, note: "Identity, landing pages, launch campaign assets" },
  { label: "Legal, registration, payment setup", amount: 70000, note: "Registration, contracts, gateway onboarding" },
  { label: "Hardware & studio equipment", amount: 120000, note: "Recording kit, lighting, editing workstations" },
];
export const INVESTMENT_SUBTOTAL = 750000;
export const INVESTMENT_CONTINGENCY_PCT = 0.1;
export const INVESTMENT_TOTAL = 825000;

/** Feasibility-platform build budget — SEPARATE from the business I0 (§3.3). */
export const PLATFORM_BUDGET = 420000;
export const PLATFORM_BUDGET_BREAKDOWN: { label: string; amount: number }[] = [
  { label: "Frontend", amount: 150000 },
  { label: "Calculation engines", amount: 120000 },
  { label: "UI/UX design", amount: 70000 },
  { label: "Reporting", amount: 40000 },
  { label: "QA & testing", amount: 40000 },
];

/* ------------------------------------------------------------------ */
/* Scheduling — platform build activities A–K (Workbook: CPM-PERT)     */
/* Duration 72 working days; critical path A–B–D–E–G–I–J–K.            */
/* ------------------------------------------------------------------ */

export const BASELINE_ACTIVITIES: Activity[] = [
  { id: "A", name: "Discovery", description: "Academic + business discovery; scope freeze (Phase 0).", duration: 5, predecessors: [], optimistic: 4, mostLikely: 5, pessimistic: 7, normalDuration: 5, crashDuration: 4, normalCost: 30000, crashCost: 38000 },
  { id: "B", name: "Research", description: "Market + financial research; sourced evidence pack (Phase 1).", duration: 8, predecessors: ["A"], optimistic: 6, mostLikely: 8, pessimistic: 11, normalDuration: 8, crashDuration: 6, normalCost: 60000, crashCost: 78000 },
  { id: "C", name: "Model validation", description: "Financial model + worked examples validated vs workbook (Phase 2).", duration: 6, predecessors: ["B"], optimistic: 5, mostLikely: 6, pessimistic: 8, normalDuration: 6, crashDuration: null, normalCost: null, crashCost: null },
  { id: "D", name: "UX & IA", description: "Personas, journeys, IA, navigation spec (Phase 3).", duration: 7, predecessors: ["B"], optimistic: 5, mostLikely: 7, pessimistic: 10, normalDuration: 7, crashDuration: 5, normalCost: 50000, crashCost: 68000 },
  { id: "E", name: "UI design", description: "Design system + 14 mockups (Phase 4).", duration: 10, predecessors: ["D"], optimistic: 8, mostLikely: 10, pessimistic: 13, normalDuration: 10, crashDuration: 8, normalCost: 70000, crashCost: 88000 },
  { id: "F", name: "Architecture", description: "Architecture, data model, engine interfaces (Phase 5).", duration: 5, predecessors: ["C", "D"], optimistic: 4, mostLikely: 5, pessimistic: 7, normalDuration: 5, crashDuration: null, normalCost: null, crashCost: null },
  { id: "G", name: "Core build", description: "Next.js app; modules 1–3, 8–9 shells (Phase 6).", duration: 18, predecessors: ["E", "F"], optimistic: 14, mostLikely: 18, pessimistic: 24, normalDuration: 18, crashDuration: 14, normalCost: 180000, crashCost: 236000 },
  { id: "H", name: "Module build", description: "Academic + engineering modules (Phase 7).", duration: 14, predecessors: ["F"], optimistic: 11, mostLikely: 14, pessimistic: 18, normalDuration: 14, crashDuration: null, normalCost: null, crashCost: null },
  { id: "I", name: "Integration", description: "Shared data model, derived values, end-to-end journey (Phase 8).", duration: 12, predecessors: ["G", "H"], optimistic: 9, mostLikely: 12, pessimistic: 16, normalDuration: 12, crashDuration: 9, normalCost: 120000, crashCost: 156000 },
  { id: "J", name: "Quality assurance", description: "Unit/integration tests, build, workbook parity (Phase 9).", duration: 8, predecessors: ["I"], optimistic: 6, mostLikely: 8, pessimistic: 11, normalDuration: 8, crashDuration: 6, normalCost: 64000, crashCost: 82000 },
  { id: "K", name: "Delivery & handover", description: "Documentation, evidence pack, final report (Phase 10).", duration: 4, predecessors: ["J"], optimistic: 3, mostLikely: 4, pessimistic: 6, normalDuration: 4, crashDuration: 3, normalCost: 32000, crashCost: 41000 },
];

/* ------------------------------------------------------------------ */
/* Location — optional physical centre (Workbook: Location sheet, EGP) */
/* ------------------------------------------------------------------ */

export const BASELINE_LOCATION_SITES: LocationSite[] = [
  { id: "site-a", name: "Site A — New Cairo", setupCost: 180000, rentMonthly: 28000, securityMonthly: 6000, operatingMonthly: 14000, distanceKm: 18, tripsPerMonth: 40, costPerKm: 12, periodMonths: 12 },
  { id: "site-b", name: "Site B — 6th of October", setupCost: 120000, rentMonthly: 19000, securityMonthly: 5000, operatingMonthly: 12000, distanceKm: 32, tripsPerMonth: 40, costPerKm: 12, periodMonths: 12 },
];

/* ------------------------------------------------------------------ */
/* Lecture 6 — classroom site selection (USD, board values)            */
/* Site A: fixed $19,000 (rent $1,000/mo × 4 mo + setup $15,000),      */
/* variable $345,000 → total $364,000.                                 */
/* Site B: fixed $53,160 (rent $5,000/mo × 4 + setup $25,000 +         */
/* security $480/wk × 17), variable $247,250 → total $300,410.         */
/* ------------------------------------------------------------------ */

export const LECTURE6_SITES: ClassroomSite[] = [
  { id: "L6-A", name: "Site A", distanceKm: 6, rentMonthly: 1000, rentMonths: 4, setupCost: 15000, securityWeekly: 0, securityWeeks: 17, quantityM3: 50000, ratePerM3PerKm: 1.15 },
  { id: "L6-B", name: "Site B", distanceKm: 4.3, rentMonthly: 5000, rentMonths: 4, setupCost: 25000, securityWeekly: 480, securityWeeks: 17, quantityM3: 50000, ratePerM3PerKm: 1.15 },
];
export const LECTURE6_WEEKS = 17;

/** Lecture 6 taxi example — board values transcribed as written (LE). */
export const BASELINE_TAXI: TaxiInputs = {
  annualKm: 50000,
  garageMonthly: 50,
  insuranceYearly: 300,
  depreciationYearly: 2000,
  gasolinePerKm: 0.12,
  oilPerKm: 0.02,
  tiresPerKm: 0.027,
  depreciationPerKm: 0.15,
  repairsPerKm: 0.03,
  driverPerKm: 0.1,
  extraKm: 2000,
};

/* ------------------------------------------------------------------ */
/* Risk register (Blueprint §11)                                       */
/* ------------------------------------------------------------------ */

export const BASELINE_RISKS: RiskItem[] = [
  { id: "R-01", title: "Enrolment below 150/mo in Year 1 (Conservative case)", category: "Market", probability: 5, impact: 4, owner: "Owner", mitigation: "Pre-launch waitlist + paid pilot cohort before full content spend", trigger: "Monthly enrolment review vs 103 break-even" },
  { id: "R-02", title: "Content production overruns (cost / time)", category: "Operational", probability: 4, impact: 4, owner: "Academic lead", mitigation: "Fixed-price per-course contracts; pilot 3 courses first; contingency in I₀", trigger: "Per-course cost exceeds EGP 15,000" },
  { id: "R-03", title: "Key instructor leaves; flagship course stalls", category: "Operational", probability: 4, impact: 3, owner: "Academic lead", mitigation: "Two instructors per flagship course; recorded content owned by the business (contract)", trigger: "Instructor notice period begins" },
  { id: "R-05", title: "Payment fees / tax higher than assumed", category: "Financial", probability: 4, impact: 3, owner: "Finance", mitigation: "Written gateway quote + accountant confirmation before launch (Gates G-1/G-5)", trigger: "Gateway quote exceeds 3% of price" },
  { id: "R-04", title: "Calculation defects in the platform's engines", category: "Technical", probability: 3, impact: 3, owner: "QA lead", mitigation: "Engine test suite (§10) in CI; workbook parity check before every demo", trigger: "Any FIN/PM/LOC/NL test fails" },
  { id: "R-06", title: "Marketing spend does not convert", category: "Market", probability: 3, impact: 2, owner: "Owner", mitigation: "Small-budget channel tests; cost-per-enrolment tracked weekly", trigger: "Cost per enrolment above plan for 2 consecutive weeks" },
  { id: "R-07", title: "Hosting / platform outage at launch", category: "Technical", probability: 2, impact: 2, owner: "Developer", mitigation: "Commodity hosting + status monitoring; static fallback page", trigger: "Uptime below 99% in launch week" },
  { id: "R-08", title: "Competitor price cut", category: "Market", probability: 2, impact: 1, owner: "Owner", mitigation: "Quarterly pricing review; differentiation on curriculum mapping, not price", trigger: "Competitor repricing detected" },
];

/* ------------------------------------------------------------------ */
/* Validation gates (§14) — the DRAFT watermark clears only when all   */
/* five pass or are explicitly accepted by the owner.                  */
/* ------------------------------------------------------------------ */

export const BASELINE_GATES: ValidationGate[] = [
  { id: "G-1", name: "Instructor quotations", description: "Written instructor rates confirming the EGP 180 / enrolment share.", status: "pending" },
  { id: "G-2", name: "Payment-fee confirmation", description: "Written gateway quote confirming the 3% payment fee.", status: "pending" },
  { id: "G-3", name: "Priced content plan", description: "Per-course production costs priced against the EGP 360,000 content budget.", status: "pending" },
  { id: "G-4", name: "Demand experiment", description: "Waitlist / paid pilot validating the 220 paid enrolments / month Year-1 assumption.", status: "pending" },
  { id: "G-5", name: "Legal and tax review", description: "Registration, contracts and tax treatment reviewed by an accountant.", status: "pending" },
];

/* ------------------------------------------------------------------ */
/* Market sources S1–S8 (Blueprint §15.1, accessed 5 Dec 2026)         */
/* ------------------------------------------------------------------ */

export interface MarketSource {
  id: string;
  title: string;
  publisher: string;
  date: string;
  url: string;
  facts: string;
  confidence: "High" | "Medium-High" | "Medium" | "Low-Medium";
}

export const MARKET_SOURCES: MarketSource[] = [
  { id: "S1", title: "From Overcrowded Classrooms to AI: Egypt's EdTech Sector Enters a New Era", publisher: "Arab Finance", date: "13 Sep 2026", url: "https://www.arabfinance.com/en/news/newdetails/from-overcrowded-classrooms-to-ai-egypt-edtech-sector-enters-new-era", facts: "EdTech USD 441m (2020) → 875m (2025, Ken Research); 28.9m pre-university students 2024/25 (CAPMAS); 92.9% of schools online.", confidence: "Medium" },
  { id: "S2", title: "ICT Indicators Quarterly Bulletin Q2 2024", publisher: "MCIT", date: "June 2024", url: "https://mcit.gov.eg/Upcont/Documents/Publications_992024000_ICT_Indicators_Quarterly_Bulletin_Q2_2024.pdf", facts: "Mobile subscriptions 110.41m; internet use 72.2% (2022/23).", confidence: "High" },
  { id: "S3", title: "Individuals using the Internet (% of population) — Egypt", publisher: "World Bank WDI (IT.NET.USER.ZS)", date: "Updated 11 Nov 2026", url: "https://api.worldbank.org/v2/country/egy/indicator/IT.NET.USER.ZS", facts: "74.6% internet users in 2024.", confidence: "High" },
  { id: "S4", title: "There Are Now More Mobile Lines Than People in Egypt", publisher: "CAPMAS via SceneNow", date: "9 Oct 2025", url: "https://scenenow.com/News/There-Are-Now-More-Mobile-Lines-Than-People-in-Egypt", facts: "Mobile lines 113.19m; active mobile internet users 84.24m (2024).", confidence: "Medium-High" },
  { id: "S5", title: "Egypt Online Education Market", publisher: "IMARC", date: "2025", url: "https://www.imarcgroup.com/egypt-online-education-market", facts: "USD 385.2m (2025) → 2,711.8m (2034), CAGR 23.49%.", confidence: "Medium" },
  { id: "S6", title: "Egypt EdTech Market", publisher: "IMARC", date: "2025", url: "https://www.imarcgroup.com/egypt-edtech-market", facts: "USD 978.0m (2025) → 2,538.7m (2034), CAGR 10.85%.", confidence: "Medium" },
  { id: "S7", title: "Egypt Smart Learning Market", publisher: "6Wresearch", date: "2025", url: "https://www.6wresearch.com/industry-report/egypt-smart-learning-market", facts: "USD 1,182m (2025) → 2,128m (2032), CAGR 12.5%.", confidence: "Medium" },
  { id: "S8", title: "Egypt EdTech company listings & K-12 ranking", publisher: "EdTechStartups.org / Fliarbi", date: "Updated 23 Nov 2026", url: "https://fliarbi.com/companies/best-k-12-edtech-companies-in-egypt/", facts: "Directory of Egyptian EdTech companies; K-12 ranking. No audited revenue figures published.", confidence: "Low-Medium" },
];

/** Market size range — definitions differ by source; the range is shown, never one picked number. */
export const MARKET_SIZE_RANGE = { lowUsdM: 309, highUsdM: 1182, note: "Range across S5–S7 by definition (online education only vs broader EdTech vs smart learning). Do not quote a single market size." };

/* ------------------------------------------------------------------ */
/* Full baseline study state                                           */
/* ------------------------------------------------------------------ */

export function baselineStudy(): StudyState {
  return {
    version: STUDY_VERSION,
    title: "Smart Academy — Feasibility Study",
    locale: "ar",
    scenarios: BASELINE_SCENARIOS,
    activeScenarioId: "base",
    activities: BASELINE_ACTIVITIES,
    locationSites: BASELINE_LOCATION_SITES,
    classroomSites: LECTURE6_SITES,
    taxi: BASELINE_TAXI,
    risks: BASELINE_RISKS,
    gates: BASELINE_GATES,
    benefitPerDay: 10000, // EGP/day — illustrative, owner-set (OD-09)
    nonlinear: { c0: 10, c1: 9, c2: -4, c3: 1, price: 12, shutdownPrice: 5, shutdownVolume: 2 },
    platformBudget: PLATFORM_BUDGET,
    // Approved-baseline date (Blueprint v1.1, 5 Dec 2026) — a fixed value
    // so server and client render identically. The store stamps the real
    // time on every user edit.
    updatedAt: "2026-12-05T00:00:00.000Z",
  };
}
