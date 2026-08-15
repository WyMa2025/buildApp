"use client";

import { getProtocol } from "@/data/protocols";
import type { SurgicalCase } from "@/lib/types";
import styles from "./StepNavigator.module.css";

interface StepNavigatorProps {
  caseData: SurgicalCase;
  onStepChange: (index: number) => void;
  onCompleteStep: (stepId: string) => void;
  onPhaseChange: (phase: SurgicalCase["phase"]) => void;
}

const PHASES: SurgicalCase["phase"][] = [
  "PRE_OP",
  "TIMEOUT",
  "INTRAOP",
  "CLOSING",
  "POST_OP",
];

export function StepNavigator({
  caseData,
  onStepChange,
  onCompleteStep,
  onPhaseChange,
}: StepNavigatorProps) {
  const protocol = getProtocol(caseData.procedureId);
  if (!protocol) return null;

  const current = protocol.steps[caseData.currentStepIndex];
  const total = protocol.steps.length;

  return (
    <section className={styles.section}>
      <div className={styles.phaseRow}>
        {PHASES.map((p) => (
          <button
            key={p}
            type="button"
            className={`${styles.phaseBtn} ${caseData.phase === p ? styles.phaseActive : ""}`}
            onClick={() => onPhaseChange(p)}
          >
            {p.replace("_", " ")}
          </button>
        ))}
      </div>

      {current ? (
        <article className={styles.currentStep}>
          <p className={styles.stepMeta}>
            Step {current.order} of {total}
          </p>
          <h2>{current.title}</h2>
          <p className={styles.detail}>{current.detail}</p>
          {current.watchFor?.length ? (
            <ul className={styles.watchFor}>
              {current.watchFor.map((w) => (
                <li key={w}>⚠ {w}</li>
              ))}
            </ul>
          ) : null}
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.secondaryBtn}
              disabled={caseData.currentStepIndex === 0}
              onClick={() => onStepChange(caseData.currentStepIndex - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => {
                onCompleteStep(current.id);
                if (caseData.currentStepIndex < total - 1) {
                  onStepChange(caseData.currentStepIndex + 1);
                }
              }}
            >
              {caseData.completedSteps.includes(current.id)
                ? "Next step"
                : "Complete & next"}
            </button>
          </div>
        </article>
      ) : (
        <p className={styles.complete}>All steps completed.</p>
      )}

      <div className={styles.timeline}>
        <h3>Protocol timeline</h3>
        <ol className={styles.stepList}>
          {protocol.steps.map((step, index) => {
            const done = caseData.completedSteps.includes(step.id);
            const active = index === caseData.currentStepIndex;
            return (
              <li key={step.id}>
                <button
                  type="button"
                  className={`${styles.stepItem} ${done ? styles.stepDone : ""} ${active ? styles.stepActive : ""}`}
                  onClick={() => onStepChange(index)}
                >
                  <span className={styles.stepNum}>{step.order}</span>
                  <span>{step.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
