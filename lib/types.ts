/**
 * Domain types for the Smart Academy Feasibility Study Platform.
 * Single source of truth for the study state shape (Blueprint v1.1 §9.4).
 * Money is stored as full-precision numbers (EGP); rounding happens only at display.
 */

export type CurrencyCode = "EGP" | "USD" | "LE";

import type { Locale } from "@/lib/i18n/types";

/** Editable financial assumption set for one scenario. */
export interface FinancialInputs {
  price: number; // EGP per paid enrolment
  instructorShare: number; // EGP per paid enrolment
  supportCost: number; // EGP per paid enrolment (support & materials)
  paymentFeePct: number; // fraction of price, e.g. 0.03
  fixedStaff: number; // EGP / month — staff salaries
  hosting: number; // EGP / month — hosting + LMS licences
  marketing: number; // EGP / month
  admin: number; // EGP / month
  otherFixed: number; // EGP / month
  investment: number; // EGP — business initial investment I0 (platform budget excluded)
  enrolmentsByYear: [number, number, number]; // paid enrolments / month, Year 1..3
  subscriptionMonthly: number; // EGP / month — optional subscription revenue
  enrolmentMode: "yearly" | "ramp";
  rampStart: number; // paid enrolments in month 1 when mode = "ramp"
  monthlyGrowthPct: number; // fraction per month when mode = "ramp"
}

export interface Scenario {
  id: string;
  name: string;
  inputs: FinancialInputs;
}

/** One scheduling activity (platform build A–K or user-defined). */
export interface Activity {
  id: string;
  name: string;
  description: string;
  duration: number; // working days (deterministic CPM duration)
  predecessors: string[]; // activity ids
  optimistic: number;
  mostLikely: number;
  pessimistic: number;
  normalDuration: number;
  crashDuration: number | null; // null = not crashable
  normalCost: number | null; // EGP
  crashCost: number | null; // EGP
}

/** Optional physical-centre site (business location comparison, EGP). */
export interface LocationSite {
  id: string;
  name: string;
  setupCost: number;
  rentMonthly: number;
  securityMonthly: number;
  operatingMonthly: number;
  distanceKm: number;
  tripsPerMonth: number;
  costPerKm: number;
  periodMonths: number;
}

/** Lecture 6 classroom site (USD, m³, km) — currency/units preserved from the board. */
export interface ClassroomSite {
  id: string;
  name: string;
  distanceKm: number;
  rentMonthly: number;
  rentMonths: number;
  setupCost: number;
  securityWeekly: number;
  securityWeeks: number;
  quantityM3: number;
  ratePerM3PerKm: number;
}

export type RiskCategory = "Market" | "Operational" | "Financial" | "Technical";

export interface RiskItem {
  id: string;
  title: string;
  category: RiskCategory;
  probability: number; // 1..5
  impact: number; // 1..5
  owner: string;
  mitigation: string;
  trigger: string;
}

export interface ValidationGate {
  id: string;
  name: string;
  description: string;
  status: "pending" | "passed" | "accepted";
}

export interface NonlinearInputs {
  c0: number;
  c1: number;
  c2: number;
  c3: number;
  price: number; // market price Cm
  shutdownPrice: number;
  shutdownVolume: number;
}

export interface TaxiInputs {
  annualKm: number;
  garageMonthly: number;
  insuranceYearly: number;
  depreciationYearly: number;
  gasolinePerKm: number;
  oilPerKm: number;
  tiresPerKm: number;
  depreciationPerKm: number;
  repairsPerKm: number;
  driverPerKm: number;
  extraKm: number;
}

export interface StudyState {
  version: number;
  title: string;
  /** UI locale ('ar' default). Added by the bilingual redesign; older saved
   *  studies without this field migrate to 'ar' on load (lib/store.tsx).
   *  It is display-only — it never affects any financial or mathematical
   *  value. */
  locale: Locale;
  scenarios: Scenario[];
  activeScenarioId: string;
  activities: Activity[];
  locationSites: LocationSite[];
  classroomSites: ClassroomSite[];
  taxi: TaxiInputs;
  risks: RiskItem[];
  gates: ValidationGate[];
  benefitPerDay: number; // EGP per day saved — owner-set, illustrative (OD-09)
  nonlinear: NonlinearInputs;
  platformBudget: number; // EGP — separate from business I0
  updatedAt: string;
}

/** Risk banding (Blueprint §11): scores 7, 13, 14 cannot occur as P×I products. */
export type RiskBand = "Low" | "Medium" | "High";
export function riskBand(score: number): RiskBand {
  if (score >= 15) return "High";
  if (score >= 8) return "Medium";
  return "Low";
}

export function formatEGP(value: number, decimals = 0): string {
  return `EGP ${value.toLocaleString("en-EG", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString("en-EG", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPct(value: number, decimals = 1): string {
  return `${(value * 100).toLocaleString("en-EG", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}
