/**
 * `common` dictionary namespace — strings shared by the shell and the
 * design-system primitives (components/ui.tsx, components/shell.tsx).
 *
 * NAMESPACE PATTERN (screen workstreams: follow this exactly):
 *   1. One file per namespace under lib/i18n/dict/<name>.ts.
 *   2. Export `<name>En` as the canonical shape and `<name>Ar` typed as
 *      `typeof <name>En` — TypeScript then enforces that Arabic has every
 *      key English has, with the same value types (including function
 *      signatures for interpolated strings).
 *   3. Register the namespace in lib/i18n/index.ts `dictionaries`.
 *   4. Consume via `const { t } = useLocale()` — never hardcode visible
 *      text in a component.
 */
export const commonEn = {
  appName: "Smart Academy",
  appSubtitle: "Feasibility Platform · v1.1",
  draftBadge: "DRAFT — assumptions unvalidated",
  evidence: "Verified evidence",
  assumption: "Illustrative assumption",
  activeScenario: "Active scenario",
  studyFile: "Study file",
  exportStudy: "Export study (JSON)",
  importStudy: "Import study (JSON)",
  resetBaseline: "Reset to baseline",
  importFileLabel: "Import study JSON file",
  mainNavLabel: "Main navigation",
  mobileNavLabel: "Mobile navigation",
  languageLabel: "Language",
  languageAr: "العربية",
  languageEn: "English",
  headerSubtitle: "All figures recompute live from the assumption store",
  footerNote:
    "Smart Academy — Interactive Feasibility Study Platform · Blueprint v1.1 · Operating profit is pre-tax, pre-depreciation · Market facts are sourced (S1–S8); all other figures are editable assumptions.",
  resetConfirm:
    "Reset the study to the approved v1.1 baseline? All edits — scenarios, activities, risks and gate changes — will be lost.",
  importErrorInvalid: "Not a valid Smart Academy study file (version or shape mismatch).",
  importErrorJson: "The file is not valid JSON.",
  importErrorRead: "Could not read the file.",
  importErrorGeneric: "Import failed.",
  /** "Base scenario" / "Conservative scenario" — scenario name first. */
  scenarioLabel: (name: string) => `${name} scenario`,
  /** "Validation gates: 3 / 5 passed or accepted" */
  gatesStatus: (passed: number, total: number) =>
    `Validation gates: ${passed} / ${total} passed or accepted`,
};

export const commonAr: typeof commonEn = {
  appName: "سمارت أكاديمي",
  appSubtitle: "منصة دراسة الجدوى · الإصدار 1.1",
  draftBadge: "مسودة — الافتراضات غير مُتحقَّق منها",
  evidence: "دليل موثَّق",
  assumption: "افتراض توضيحي",
  activeScenario: "السيناريو النشط",
  studyFile: "ملف الدراسة",
  exportStudy: "تصدير الدراسة (JSON)",
  importStudy: "استيراد دراسة (JSON)",
  resetBaseline: "إعادة تعيين إلى الأساس",
  importFileLabel: "استيراد ملف دراسة JSON",
  mainNavLabel: "التنقل الرئيسي",
  mobileNavLabel: "التنقل على الجوال",
  languageLabel: "اللغة",
  languageAr: "العربية",
  languageEn: "English",
  headerSubtitle: "جميع الأرقام تُعاد حسابها مباشرةً من مخزن الافتراضات",
  footerNote:
    "سمارت أكاديمي — منصة دراسة الجدوى التفاعلية · المخطط الإصدار 1.1 · الربح التشغيلي قبل الضرائب وقبل الإهلاك · حقائق السوق موثَّقة بالمصادر (S1–S8)؛ وجميع الأرقام الأخرى افتراضات قابلة للتعديل.",
  resetConfirm:
    "إعادة تعيين الدراسة إلى الأساس المعتمد في الإصدار 1.1؟ ستفقد جميع التعديلات — السيناريوهات والأنشطة والمخاطر وتغييرات بوابات التحقق.",
  importErrorInvalid: "ليس ملف دراسة صالحًا لسمارت أكاديمي (عدم تطابق الإصدار أو البنية).",
  importErrorJson: "الملف ليس بصيغة JSON صالحة.",
  importErrorRead: "تعذّرت قراءة الملف.",
  importErrorGeneric: "فشل الاستيراد.",
  scenarioLabel: (name: string) => `سيناريو ${name}`,
  gatesStatus: (passed: number, total: number) =>
    `بوابات التحقق: ${passed} من ${total} تم اجتيازها أو قبولها`,
};
