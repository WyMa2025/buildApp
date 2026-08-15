import { getChecklist, getProtocol } from "@/data/protocols";
import type { AssistantResponse, SurgicalCase } from "@/lib/types";

function normalizeQuery(q: string): string {
  return q.toLowerCase().trim();
}

function matchBranch(query: string, triggers: string[]): boolean {
  return triggers.some((t) => query.includes(t));
}

export function buildCaseContext(caseData: SurgicalCase): string {
  const protocol = getProtocol(caseData.procedureId);
  if (!protocol) return "Unknown procedure.";

  const step = protocol.steps[caseData.currentStepIndex];
  const alerts = caseData.alerts.map((a) => a.label).join("; ");

  const preOp = getChecklist("pre_op");
  const timeout = getChecklist("timeout");
  const preDone = preOp.items.filter(
    (i) => caseData.checklists.pre_op[i.id]?.done,
  ).length;
  const toDone = timeout.items.filter(
    (i) => caseData.checklists.timeout[i.id]?.done,
  ).length;

  return [
    `Procedure: ${protocol.name}`,
    `Phase: ${caseData.phase}`,
    `Current step: ${step ? `${step.order}/${protocol.steps.length} — ${step.title}` : "Complete"}`,
    `Patient: ${caseData.patientInitials}, ${caseData.age}${caseData.sex}`,
    `Alerts: ${alerts || "None"}`,
    `Pre-op checklist: ${preDone}/${preOp.items.length}`,
    `Time-out checklist: ${toDone}/${timeout.items.length}`,
  ].join("\n");
}

export function getNextStepResponse(caseData: SurgicalCase): AssistantResponse {
  const protocol = getProtocol(caseData.procedureId);
  if (!protocol) {
    return {
      message: "Procedure protocol not found. Verify case configuration.",
      warnings: ["No protocol loaded"],
    };
  }

  const preOp = getChecklist("pre_op");
  const timeout = getChecklist("timeout");
  const incompletePre = preOp.items.filter(
    (i) => i.required && !caseData.checklists.pre_op[i.id]?.done,
  );
  const incompleteTimeout = timeout.items.filter(
    (i) => i.required && !caseData.checklists.timeout[i.id]?.done,
  );

  if (caseData.phase === "PRE_OP" && incompletePre.length > 0) {
    return {
      message: `Before entering the OR, complete pre-op checklist: "${incompletePre[0].label}" (${preOp.items.length - incompletePre.length}/${preOp.items.length} done).`,
      warnings: caseData.alerts
        .filter((a) => a.severity !== "info")
        .map((a) => a.label),
      sources: ["Institution Pre-op Checklist v1.0"],
    };
  }

  if (
    (caseData.phase === "PRE_OP" || caseData.phase === "TIMEOUT") &&
    incompleteTimeout.length > 0
  ) {
    return {
      message: `Perform surgical time-out before incision. Next item: "${incompleteTimeout[0].label}".`,
      warnings: ["Do not proceed until time-out is complete"],
      sources: ["WHO Surgical Safety Checklist"],
    };
  }

  const step = protocol.steps[caseData.currentStepIndex];
  if (!step) {
    return {
      message:
        "All protocol steps completed. Proceed to closing checklist and post-op documentation.",
      stepNumber: protocol.steps.length,
      totalSteps: protocol.steps.length,
      sources: [protocol.name],
    };
  }

  const warnings = [
    ...caseData.alerts
      .filter((a) => a.severity !== "info")
      .map((a) => a.label),
    ...(step.watchFor ?? []),
  ];

  return {
    message: `Step ${step.order}/${protocol.steps.length}: ${step.title}`,
    stepNumber: step.order,
    totalSteps: protocol.steps.length,
    action: step.detail,
    rationale: `Standard step in ${protocol.name} protocol.`,
    warnings: warnings.length > 0 ? warnings : undefined,
    sources: [`${protocol.name} — Institution SOP v3.2`],
  };
}

export function answerAssistantQuery(
  caseData: SurgicalCase,
  query: string,
): AssistantResponse {
  const q = normalizeQuery(query);
  const protocol = getProtocol(caseData.procedureId);

  if (!protocol) {
    return { message: "No protocol found for this case." };
  }

  if (
    q.includes("next") ||
    q.includes("what do i") ||
    q.includes("what should i") ||
    q === "help" ||
    q === "?"
  ) {
    return getNextStepResponse(caseData);
  }

  if (q.includes("brief") || q.includes("summary") || q.includes("pre-op")) {
    const alerts = caseData.alerts.map((a) => `• ${a.label}`).join("\n");
    return {
      message: `Pre-op briefing for ${protocol.name}`,
      action: `${caseData.patientInitials} (${caseData.age}${caseData.sex}) — OR ${caseData.orRoom} at ${caseData.scheduledTime}.\n\nKey flags:\n${alerts || "• No special flags"}\n\nEstimated duration: ${protocol.estimatedMinutes} min.\n\nVerify against local protocol before proceeding.`,
      sources: [protocol.name, "Pre-op Briefing Template"],
    };
  }

  for (const branch of protocol.branches) {
    if (matchBranch(q, [branch.trigger, ...branch.title.toLowerCase().split(" ")])) {
      const first = branch.steps[0];
      return {
        message: `Branch activated: ${branch.title}`,
        action: first
          ? `${first.order}. ${first.title}: ${first.detail}`
          : branch.title,
        warnings: [
          "Verify against institutional pathway",
          "Escalate to senior if not controlled",
        ],
        sources: [`${protocol.name} — ${branch.title} pathway`],
      };
    }
  }

  if (q.includes("checklist") || q.includes("timeout") || q.includes("count")) {
    const closing = getChecklist("closing");
    const incomplete = closing.items.filter(
      (i) => i.required && !caseData.checklists.closing[i.id]?.done,
    );
    if (incomplete.length > 0) {
      return {
        message: `Closing checklist in progress.`,
        action: `Next: ${incomplete[0].label}`,
        sources: ["Closing Count Checklist"],
      };
    }
    return {
      message: "All closing checklist items appear complete.",
      sources: ["Closing Count Checklist"],
    };
  }

  if (q.includes("alert") || q.includes("allerg") || q.includes("flag")) {
    if (caseData.alerts.length === 0) {
      return { message: "No patient alerts on file for this case." };
    }
    return {
      message: "Patient alerts:",
      action: caseData.alerts.map((a) => `[${a.severity}] ${a.label}`).join("\n"),
      warnings: caseData.alerts
        .filter((a) => a.severity === "critical")
        .map((a) => a.label),
    };
  }

  const step = protocol.steps[caseData.currentStepIndex];
  if (step && (q.includes("current") || q.includes("where am i"))) {
    return {
      message: `You are on step ${step.order}/${protocol.steps.length}.`,
      action: `${step.title}: ${step.detail}`,
      warnings: step.watchFor,
      sources: [protocol.name],
    };
  }

  return {
    message:
      "I can help with: \"What's next?\", pre-op briefing, complication pathways (e.g. bleeding), checklists, and patient alerts.",
    action: "Try asking: \"What's next?\" or \"Brief me\"",
    warnings: ["Always verify against local institutional protocol"],
    sources: ["Surgery Assistant — decision support only"],
  };
}

export function formatAssistantReply(response: AssistantResponse): string {
  const parts: string[] = [response.message];
  if (response.action) parts.push("", response.action);
  if (response.rationale) parts.push("", `Why: ${response.rationale}`);
  if (response.warnings?.length) {
    parts.push("", "⚠ " + response.warnings.join("\n⚠ "));
  }
  if (response.sources?.length) {
    parts.push("", `Sources: ${response.sources.join(", ")}`);
  }
  return parts.join("\n");
}
