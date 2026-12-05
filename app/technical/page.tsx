"use client";
/**
 * Module 3 — Technical & Operational Analysis.
 * Proves the business can be run, not just modelled. The personnel table
 * is LINKED to the financial model: the sum of role costs is the active
 * scenario's "Fixed staff salaries" — one source of truth, no duplicated
 * cost entries. Contracted instructors are paid per enrolment (variable
 * cost) and deliberately do not appear in the fixed personnel table.
 */
import { useState } from "react";
import {
  Badge,
  Button,
  Callout,
  Card,
  DataTable,
  EvidenceBadge,
  Field,
  NumberInput,
  PageHeader,
} from "@/components/ui";
import { useStudy } from "@/lib/store";
import { fixedCostPerMonth } from "@/lib/engines/finance";
import { formatEGP, formatNumber } from "@/lib/types";

/** Illustrative split of the approved EGP 54,000/month staff total. */
const BASE_SPLIT = [
  { role: "Academic lead", count: 1, monthlyCost: 22000, responsibility: "Curriculum, instructor quality, content review" },
  { role: "Operations / admin", count: 1, monthlyCost: 16000, responsibility: "Student onboarding, support, payments, refunds" },
  { role: "Content producer", count: 1, monthlyCost: 16000, responsibility: "Studio recording, editing, publishing" },
];
const BASE_SPLIT_TOTAL = BASE_SPLIT.reduce((s, r) => s + r.monthlyCost, 0);

interface WorkflowStep {
  step: string;
  owner: string;
  failure: string;
}
interface Workflow {
  name: string;
  description: string;
  steps: WorkflowStep[];
}

const WORKFLOWS: Workflow[] = [
  {
    name: "Course production",
    description: "Brief → Record → Review → Publish → QA (Blueprint §2.9).",
    steps: [
      { step: "Brief — curriculum-mapped outline approved", owner: "Academic lead", failure: "Brief lacks curriculum mapping → rejected at review; curriculum checklist required." },
      { step: "Record — studio recording with instructor", owner: "Content producer", failure: "Instructor unavailable → substitute from approved pool." },
      { step: "Review — factual and pedagogical review", owner: "Academic lead", failure: "Factual error found → returned to Record for correction." },
      { step: "Publish — upload to hosted LMS", owner: "Operations / admin", failure: "LMS upload fails → retry with status monitoring; incident logged." },
      { step: "QA — video, quiz and access check before launch", owner: "Academic lead", failure: "Broken video or quiz → launch held until fixed." },
    ],
  },
  {
    name: "Instructor onboarding",
    description: "Recruitment, training and pilot review before an instructor's first course goes live.",
    steps: [
      { step: "Recruitment — applications screened against subject criteria", owner: "Academic lead", failure: "No qualified applicant → widen pool or revise the share offer." },
      { step: "Contract — content ownership and per-enrolment share agreed", owner: "Operations / admin", failure: "Ownership clause disputed → legal review (Gate G-5)." },
      { step: "Training — recording standards and platform walkthrough", owner: "Academic lead", failure: "Instructor misses recording standards → coaching and re-record." },
      { step: "Pilot review — pilot cohort feedback on first lessons", owner: "Academic lead", failure: "Pilot feedback poor → revise content or replace instructor." },
      { step: "Publish — instructor's course listed; payment setup verified", owner: "Operations / admin", failure: "Payment setup incomplete → gateway onboarding check before launch." },
    ],
  },
  {
    name: "Student onboarding",
    description: "From first visit to first lesson — the funnel Gate G-4 must validate.",
    steps: [
      { step: "Discover — landing page and course catalogue", owner: "Marketing", failure: "Page does not convert → A/B test messaging (Gate G-4)." },
      { step: "Register — account creation", owner: "Operations / admin", failure: "Account creation error → support escalation with tracking ID." },
      { step: "Pay — gateway payment", owner: "Finance", failure: "Gateway declines payment → retry and offer an alternative method." },
      { step: "Access — LMS enrolment provisioned", owner: "Developer", failure: "Enrolment not provisioned → manual enrolment and incident log." },
      { step: "First lesson — welcome and first-lesson prompt", owner: "Academic lead", failure: "Student never starts → welcome message and reminder sequence." },
    ],
  },
  {
    name: "Support escalation",
    description: "Single inbox, tracked tickets, a 24-hour first-response target.",
    steps: [
      { step: "Ticket received — single inbox, tracking ID issued", owner: "Support (Operations / admin)", failure: "Ticket lost → single inbox is mandatory; no side-channel support." },
      { step: "Triage — classify urgency and topic", owner: "Support (Operations / admin)", failure: "Misclassified urgency → triage checklist applied." },
      { step: "Resolve (L1) — first-line resolution", owner: "Support (Operations / admin)", failure: "Unresolved in 24 hours → escalate to L2." },
      { step: "Escalate (L2) — academic or technical owner", owner: "Academic lead / Developer", failure: "No owner available → on-call rota covers launch weeks." },
      { step: "Close — confirm resolution with the student", owner: "Support (Operations / admin)", failure: "Student not satisfied → reopen and review compensation." },
    ],
  },
  {
    name: "Payment administration & refunds",
    description: "Gateway settlement, instructor-share accrual and the refund policy (Gate G-5).",
    steps: [
      { step: "Payment received — gateway confirms the transaction", owner: "Finance", failure: "Settlement mismatch → daily reconciliation against gateway report." },
      { step: "Settlement — funds settled net of the gateway fee", owner: "Finance", failure: "Fee higher than the assumed 3% → written gateway quote (Gate G-2)." },
      { step: "Instructor share accrual — EGP 180 per paid enrolment", owner: "Finance", failure: "Enrolment count disputed → LMS report is the source of truth." },
      { step: "Refund request — student requests a refund", owner: "Support (Operations / admin)", failure: "Request outside the policy window → clear refund policy applied (Gate G-5)." },
      { step: "Review — evidence of fault or non-delivery checked", owner: "Finance", failure: "No evidence either way → documented decision, student notified." },
      { step: "Refund / decline — payment reversed or decision explained", owner: "Finance", failure: "Refund delayed → 5-working-day SLA, escalated to owner." },
    ],
  },
];

const CHECKLIST: { item: string; status: "Ready" | "Planned" | "Not required in MVP"; detail: string }[] = [
  { item: "Frontend — Next.js 16, React, strict TypeScript, Tailwind", status: "Ready", detail: "This platform. No novel engineering required (Blueprint §2.8)." },
  { item: "Hosting — commodity static hosting (Vercel or equivalent)", status: "Ready", detail: "EGP 12,000 / month, covering hosting, CDN and SaaS tools — illustrative, to be requoted." },
  { item: "Hosted LMS subscription", status: "Ready", detail: "EGP 6,000 / month licences. The business launches on an existing hosted LMS; no LMS capex." },
  { item: "Database", status: "Not required in MVP", detail: "Browser-local persistence with a versioned schema; no PostgreSQL until a documented trigger (§9.2)." },
  { item: "Backend / authentication", status: "Not required in MVP", detail: "Single-user analytical tool. No NestJS, no accounts until a documented trigger." },
  { item: "Backup & recovery", status: "Ready", detail: "Private GitHub repository + JSON study export / import." },
  { item: "Security", status: "Ready", detail: "No secrets, no credentials, no student personal data in the MVP." },
  { item: "PDF export", status: "Ready", detail: "Print stylesheet + browser print-to-PDF on the Final Report page." },
];

export default function TechnicalPage() {
  const { study, setStudy } = useStudy();
  const active =
    study.scenarios.find((s) => s.id === study.activeScenarioId) ?? study.scenarios[0];
  const inputs = active?.inputs;

  const [roles, setRoles] = useState(() =>
    BASE_SPLIT.map((r) => ({
      ...r,
      monthlyCost: Math.round(r.monthlyCost * ((inputs?.fixedStaff ?? BASE_SPLIT_TOTAL) / BASE_SPLIT_TOTAL)),
    })),
  );

  // Re-derive the role split when the active scenario changes (React's
  // "adjusting state during render" pattern — the split is derived from
  // the active scenario, so it is reset here rather than in an effect).
  const [prevScenarioId, setPrevScenarioId] = useState(study.activeScenarioId);
  if (prevScenarioId !== study.activeScenarioId) {
    setPrevScenarioId(study.activeScenarioId);
    const fixedStaff = inputs?.fixedStaff ?? BASE_SPLIT_TOTAL;
    setRoles(
      BASE_SPLIT.map((r) => ({
        ...r,
        monthlyCost: Math.round((r.monthlyCost * fixedStaff) / BASE_SPLIT_TOTAL),
      })),
    );
  }

  if (!inputs || !active) {
    return (
      <Callout tone="danger" title="No active scenario">
        The study has no scenario to display.
      </Callout>
    );
  }

  const rolesTotal = roles.reduce((s, r) => s + r.monthlyCost, 0);
  const fixedStaff = inputs.fixedStaff;
  const inSync = rolesTotal === fixedStaff;
  const fixedTotal = fixedCostPerMonth(inputs);

  const updateRole = (index: number, monthlyCost: number) => {
    const next = roles.map((r, i) => (i === index ? { ...r, monthlyCost } : r));
    setRoles(next);
    const sum = next.reduce((s, r) => s + r.monthlyCost, 0);
    setStudy((prev) => ({
      ...prev,
      scenarios: prev.scenarios.map((sc) =>
        sc.id === active.id ? { ...sc, inputs: { ...sc.inputs, fixedStaff: sum } } : sc,
      ),
    }));
  };

  const resyncRoles = () => {
    setRoles(
      BASE_SPLIT.map((r) => ({
        ...r,
        monthlyCost: Math.round((r.monthlyCost * fixedStaff) / BASE_SPLIT_TOTAL),
      })),
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Module 3 · Technical & Operational Analysis"
        title="Technical & Operational Analysis"
        description="Feasible with standard web technology at small scale: 3 core staff plus contracted instructors paid per enrolment. The binding constraints are content production and calculation correctness — not infrastructure."
        actions={<Badge tone="navy">Active scenario: {active.name}</Badge>}
      />

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title="Infrastructure checklist" subtitle="Blueprint §9 — frontend-first MVP, honest seams">
          <ul className="space-y-3">
            {CHECKLIST.map((c) => (
              <li key={c.item} className="flex items-start justify-between gap-3 border-b border-navy-100 pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-[14px] font-medium text-navy">{c.item}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-slate-custom">{c.detail}</p>
                </div>
                <Badge tone={c.status === "Ready" ? "green" : c.status === "Planned" ? "gold" : "neutral"}>
                  {c.status}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Hosting, software & hardware" subtitle="Costs are the same figures the financial model uses — not a second copy">
          <DataTable
            headers={["Requirement", "Cost", "Where it lives in the model"]}
            rows={[
              ["Hosting + CDN + SaaS tools", `${formatEGP(12000)} / mo`, "Fixed cost — hosting line"],
              ["Hosted LMS licences", `${formatEGP(6000)} / mo`, "Fixed cost — hosting line (EGP 18,000 total)"],
              ["Recording kit, lighting, editing workstations", `${formatEGP(120000)} one-off`, "Business investment I₀ — hardware line"],
              ["Next.js / React / TypeScript / Tailwind / Recharts", "No licence cost", "Open-source stack"],
              ["Feasibility platform build (this app)", `${formatEGP(study.platformBudget)} one-off`, "SEPARATE budget — never inside business I₀"],
            ]}
          />
          <p className="mt-3 text-[13px] leading-relaxed text-slate-custom">
            Hosting is a commodity cost at MVP scale (EGP 12,000 / month, illustrative, to be requoted).{" "}
            <EvidenceBadge kind="assumption" /> The business launches on an existing hosted LMS, so no LMS
            development is charged to the business (OD-10: a custom LMS would be a separate capex line).
          </p>
        </Card>
      </div>

      <div className="mb-5">
        <Card
          title="Human resources — personnel table"
          subtitle="Linked to the financial model: the role total below IS the active scenario's 'Fixed staff salaries'. Edit a role and the financial model follows."
          action={<Badge tone={inSync ? "green" : "accent"}>{inSync ? "In sync" : "Out of sync"}</Badge>}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            {roles.map((r, i) => (
              <Field key={r.role} label={`${r.role} × ${r.count}`} hint={r.responsibility}>
                <NumberInput
                  value={r.monthlyCost}
                  onChange={(n) => updateRole(i, Math.max(0, n))}
                  min={0}
                  ariaLabel={`Monthly cost for ${r.role}`}
                />
              </Field>
            ))}
          </div>
          <div className="mt-4 rounded-md bg-navy-50 px-4 py-3 text-[14px]">
            <p>
              <span className="font-semibold text-navy">Personnel total: {formatEGP(rolesTotal)} / month</span>
              {"  =  "}
              <span className="font-semibold text-navy">Fixed staff salaries in the {active.name} scenario: {formatEGP(fixedStaff)} / month</span>
            </p>
            <p className="mt-1 text-[13px] text-slate-custom">
              Total fixed cost for the {active.name} scenario is {formatEGP(fixedTotal)} / month (staff{" "}
              {formatEGP(fixedStaff)} + hosting {formatEGP(inputs.hosting)} + marketing{" "}
              {formatEGP(inputs.marketing)} + admin {formatEGP(inputs.admin)} + other{" "}
              {formatEGP(inputs.otherFixed)}). Contracted instructors are paid {formatEGP(inputs.instructorShare)}{" "}
              per enrolment — a variable cost, not a salary line.
            </p>
          </div>
          {!inSync && (
            <div className="mt-3">
              <Callout tone="warning" title="Personnel split does not match the financial model">
                The role costs sum to {formatEGP(rolesTotal)} / month but the {active.name} scenario&apos;s
                fixed staff salaries are {formatEGP(fixedStaff)} / month (edited in the Financial Simulator).
                Re-sync to redistribute the approved total across the roles, or edit the roles above — either
                way the model keeps a single staff-cost figure.
                <div className="mt-2">
                  <Button variant="secondary" onClick={resyncRoles}>
                    Re-sync split to {formatEGP(fixedStaff)} / month
                  </Button>
                </div>
              </Callout>
            </div>
          )}
          <p className="mt-3 text-[12px] text-slate-custom">
            The role split is an illustrative distribution of the approved staff total — the model only fixes the
            total. Operational risk: instructor dependency — the risk register requires a two-instructor minimum
            per flagship course (R-03).
          </p>
        </Card>
      </div>

      <Card title="Operating workflows" subtitle="Every step names its owner and its failure mode (Blueprint §5, Module 3)">
        <div className="space-y-5">
          {WORKFLOWS.map((w) => (
            <div key={w.name}>
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="text-[15px] font-semibold text-navy">{w.name}</h3>
                <p className="text-[13px] text-slate-custom">{w.description}</p>
              </div>
              <ol className="mt-2 space-y-2">
                {w.steps.map((s, i) => (
                  <li key={s.step} className="flex gap-3 rounded-md border border-navy-100 bg-navy-50/50 px-3 py-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-[12px] font-bold text-white">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-navy">{s.step}</p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-slate-custom">
                        <span className="font-semibold text-navy-700">Owner:</span> {s.owner} ·{" "}
                        <span className="font-semibold text-navy-700">Failure point:</span> {s.failure}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
