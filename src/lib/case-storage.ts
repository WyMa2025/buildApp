import { SAMPLE_CASES } from "@/data/sample-cases";
import type { SurgicalCase } from "@/lib/types";

const STORAGE_KEY = "surgery-assistant-cases-v1";
const STORE_EVENT = "surgery-assistant-cases-changed";

type Listener = () => void;
const listeners = new Set<Listener>();

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
}

export function subscribeCases(callback: Listener): () => void {
  listeners.add(callback);
  if (typeof window !== "undefined") {
    window.addEventListener(STORE_EVENT, callback);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener(STORE_EVENT, callback);
    }
  };
}

export function loadCases(): SurgicalCase[] {
  if (typeof window === "undefined") return SAMPLE_CASES;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_CASES));
      return SAMPLE_CASES;
    }
    return JSON.parse(raw) as SurgicalCase[];
  } catch {
    return SAMPLE_CASES;
  }
}

export function getServerCases(): SurgicalCase[] {
  return SAMPLE_CASES;
}

export function saveCases(cases: SurgicalCase[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  notify();
}

export function getCaseById(id: string): SurgicalCase | undefined {
  return loadCases().find((c) => c.id === id);
}

export function updateCase(
  id: string,
  updater: (c: SurgicalCase) => SurgicalCase,
): SurgicalCase[] {
  const cases = loadCases();
  const next = cases.map((c) => (c.id === id ? updater(c) : c));
  saveCases(next);
  return next;
}

export function resetCasesToSample(): SurgicalCase[] {
  saveCases(SAMPLE_CASES);
  return SAMPLE_CASES;
}

export function checklistProgress(
  caseData: SurgicalCase,
  type: keyof SurgicalCase["checklists"],
  totalItems: number,
): number {
  const done = Object.values(caseData.checklists[type]).filter((i) => i.done)
    .length;
  return totalItems === 0 ? 0 : Math.round((done / totalItems) * 100);
}

export function caseReadiness(
  caseData: SurgicalCase,
  checklistCounts: { pre: number; timeout: number; closing: number },
): number {
  const pre = checklistProgress(caseData, "pre_op", checklistCounts.pre);
  const timeout = checklistProgress(caseData, "timeout", checklistCounts.timeout);
  const phaseWeight =
    caseData.phase === "PRE_OP"
      ? pre * 0.7 + timeout * 0.3
      : caseData.phase === "TIMEOUT"
        ? pre * 0.3 + timeout * 0.7
        : caseData.phase === "INTRAOP"
          ? 100
          : 50;
  return Math.round(phaseWeight);
}
