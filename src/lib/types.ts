export type CasePhase =
  | "PRE_OP"
  | "TIMEOUT"
  | "INTRAOP"
  | "CLOSING"
  | "POST_OP";

export type ChecklistType = "pre_op" | "timeout" | "closing";

export interface PatientAlert {
  id: string;
  severity: "info" | "warning" | "critical";
  label: string;
}

export interface ProcedureStep {
  id: string;
  order: number;
  title: string;
  detail: string;
  watchFor?: string[];
}

export interface ProcedureBranch {
  id: string;
  trigger: string;
  title: string;
  steps: ProcedureStep[];
}

export interface ProcedureTemplate {
  id: string;
  name: string;
  specialty: string;
  estimatedMinutes: number;
  steps: ProcedureStep[];
  branches: ProcedureBranch[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  required: boolean;
}

export interface ChecklistTemplate {
  type: ChecklistType;
  title: string;
  items: ChecklistItem[];
}

export interface SurgicalCase {
  id: string;
  patientInitials: string;
  age: number;
  sex: "M" | "F" | "X";
  procedureId: string;
  scheduledTime: string;
  orRoom: string;
  surgeon: string;
  alerts: PatientAlert[];
  phase: CasePhase;
  currentStepIndex: number;
  completedSteps: string[];
  checklists: Record<
    ChecklistType,
    Record<string, { done: boolean; at?: string }>
  >;
  notes: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  stepRef?: string;
  warnings?: string[];
  sources?: string[];
  at: string;
}

export interface AssistantResponse {
  message: string;
  stepNumber?: number;
  totalSteps?: number;
  action?: string;
  rationale?: string;
  warnings?: string[];
  sources?: string[];
}
