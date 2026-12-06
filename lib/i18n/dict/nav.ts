/**
 * `nav` dictionary namespace — sidebar group headings and screen labels.
 * The shell's NAV structure (hrefs + icons) lives in components/shell.tsx;
 * only the visible labels live here so a locale switch re-renders them.
 */
export const navEn = {
  groups: {
    study: "Study",
    feasibility: "Feasibility",
    financial: "Financial",
    locationCost: "Location & Cost",
    scheduling: "Scheduling",
    assurance: "Assurance",
  },
  items: {
    overview: "Executive Overview",
    market: "Market Feasibility",
    technical: "Technical & Ops",
    financial: "Financial Feasibility",
    scenarios: "Scenario Comparison",
    location: "Location Comparison",
    nonlinear: "Nonlinear Cost Analysis",
    scheduling: "Scheduling Studio",
    gantt: "Gantt Chart",
    network: "Network Diagram",
    pert: "PERT Analysis",
    crashing: "Time Crashing",
    risk: "Risk Analysis",
    report: "Final Feasibility Report",
  },
};

export const navAr: typeof navEn = {
  groups: {
    study: "الدراسة",
    feasibility: "الجدوى",
    financial: "المالية",
    locationCost: "الموقع والتكلفة",
    scheduling: "الجدولة",
    assurance: "الضمان",
  },
  items: {
    overview: "النظرة التنفيذية",
    market: "جدوى السوق",
    technical: "الجدوى الفنية والتشغيلية",
    financial: "الجدوى المالية",
    scenarios: "مقارنة السيناريوهات",
    location: "مقارنة المواقع",
    nonlinear: "تحليل التكلفة غير الخطية",
    scheduling: "استوديو الجدولة",
    gantt: "مخطط جانت",
    network: "مخطط الشبكة",
    pert: "تحليل بيرت",
    crashing: "ضغط المدة",
    risk: "تحليل المخاطر",
    report: "تقرير الجدوى النهائي",
  },
};
