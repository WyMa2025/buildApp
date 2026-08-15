import type { SurgicalCase } from "@/lib/types";

function emptyChecklists(): SurgicalCase["checklists"] {
  return { pre_op: {}, timeout: {}, closing: {} };
}

export const SAMPLE_CASES: SurgicalCase[] = [
  {
    id: "case-1",
    patientInitials: "M.K.",
    age: 54,
    sex: "F",
    procedureId: "lap-chole",
    scheduledTime: "08:00",
    orRoom: "OR 3",
    surgeon: "Dr. Weber",
    alerts: [
      {
        id: "a1",
        severity: "warning",
        label: "Prior RUQ laparoscopy (2019) — expect adhesions",
      },
      {
        id: "a2",
        severity: "critical",
        label: "Penicillin allergy — use cefazolin alternative per protocol",
      },
    ],
    phase: "PRE_OP",
    currentStepIndex: 0,
    completedSteps: [],
    checklists: emptyChecklists(),
    notes: "",
  },
  {
    id: "case-2",
    patientInitials: "J.R.",
    age: 28,
    sex: "M",
    procedureId: "appendectomy",
    scheduledTime: "10:30",
    orRoom: "OR 1",
    surgeon: "Dr. Weber",
    alerts: [
      {
        id: "a3",
        severity: "warning",
        label: "WBC 14.2 — perforated appendicitis possible",
      },
    ],
    phase: "PRE_OP",
    currentStepIndex: 0,
    completedSteps: [],
    checklists: emptyChecklists(),
    notes: "",
  },
  {
    id: "case-3",
    patientInitials: "H.S.",
    age: 62,
    sex: "M",
    procedureId: "inguinal-hernia",
    scheduledTime: "14:00",
    orRoom: "OR 5",
    surgeon: "Dr. Müller",
    alerts: [
      {
        id: "a4",
        severity: "info",
        label: "On apixaban — held 48h per cardiology",
      },
    ],
    phase: "PRE_OP",
    currentStepIndex: 0,
    completedSteps: [],
    checklists: emptyChecklists(),
    notes: "",
  },
];
