"use client";
/**
 * Study store (Blueprint §9.3): a single typed state, validated at the
 * boundary, persisted to localStorage with a versioned schema.
 * Components never compute — they read derived engine output.
 */
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { StudyState } from "@/lib/types";
import { baselineStudy, STORAGE_KEY, STUDY_VERSION } from "@/lib/data/baseline";

interface StudyContextValue {
  study: StudyState;
  loaded: boolean;
  setStudy: (updater: (prev: StudyState) => StudyState) => void;
  resetToBaseline: () => void;
  exportJSON: () => void;
  importJSON: (json: string) => { ok: boolean; error?: string };
}

const StudyContext = createContext<StudyContextValue | null>(null);

function isValidStudy(value: unknown): value is StudyState {
  if (typeof value !== "object" || value === null) return false;
  const s = value as StudyState;
  return (
    s.version === STUDY_VERSION &&
    Array.isArray(s.scenarios) &&
    s.scenarios.length > 0 &&
    Array.isArray(s.activities) &&
    Array.isArray(s.risks) &&
    Array.isArray(s.gates)
  );
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [study, setStudyState] = useState<StudyState>(() => baselineStudy());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        // Deliberate exception to react-hooks/set-state-in-effect: this is
        // a one-time mount sync from the external system (localStorage),
        // with [] deps, so it cannot cascade or loop. Loading must happen
        // after mount so server rendering still emits the baseline.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (isValidStudy(parsed)) setStudyState(parsed);
      }
    } catch {
      // Corrupt saved study: keep the approved baseline.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(study));
    } catch {
      // Storage full or unavailable — the in-memory study still works.
    }
  }, [study, loaded]);

  const value = useMemo<StudyContextValue>(
    () => ({
      study,
      loaded,
      setStudy: (updater) =>
        setStudyState((prev) => ({ ...updater(prev), updatedAt: new Date().toISOString() })),
      resetToBaseline: () => setStudyState(baselineStudy()),
      exportJSON: () => {
        const blob = new Blob([JSON.stringify(study, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "smart-academy-study.json";
        a.click();
        URL.revokeObjectURL(url);
      },
      importJSON: (json: string) => {
        try {
          const parsed: unknown = JSON.parse(json);
          if (!isValidStudy(parsed)) {
            return { ok: false, error: "Not a valid Smart Academy study file (version or shape mismatch)." };
          }
          setStudyState(parsed);
          return { ok: true };
        } catch {
          return { ok: false, error: "The file is not valid JSON." };
        }
      },
    }),
    [study, loaded],
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy must be used inside <StudyProvider>");
  return ctx;
}
