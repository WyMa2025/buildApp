"use client";

import { useCallback, useSyncExternalStore } from "react";
import { SAMPLE_CASES } from "@/data/sample-cases";
import { CHECKLISTS } from "@/data/protocols";
import {
  caseReadiness,
  getServerCases,
  loadCases,
  resetCasesToSample,
  saveCases,
  subscribeCases,
  updateCase,
} from "@/lib/case-storage";
import type { SurgicalCase } from "@/lib/types";

export function useCases() {
  const cases = useSyncExternalStore(
    subscribeCases,
    loadCases,
    getServerCases,
  );

  const refresh = useCallback(() => {
    saveCases(loadCases());
  }, []);

  const patchCase = useCallback(
    (id: string, updater: (c: SurgicalCase) => SurgicalCase) => {
      updateCase(id, updater);
    },
    [],
  );

  const reset = useCallback(() => {
    resetCasesToSample();
  }, []);

  return { cases, ready: true, refresh, patchCase, reset };
}

export function useCase(id: string) {
  const { cases, ready, patchCase, refresh } = useCases();
  const caseData = cases.find((c) => c.id === id);

  return { caseData, ready, patchCase, refresh };
}

export function getReadiness(caseData: SurgicalCase): number {
  return caseReadiness(caseData, {
    pre: CHECKLISTS.find((c) => c.type === "pre_op")!.items.length,
    timeout: CHECKLISTS.find((c) => c.type === "timeout")!.items.length,
    closing: CHECKLISTS.find((c) => c.type === "closing")!.items.length,
  });
}

export { SAMPLE_CASES, saveCases };
