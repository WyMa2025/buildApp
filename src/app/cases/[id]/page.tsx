"use client";

import { use, useCallback, useState } from "react";
import Link from "next/link";
import { AssistantPanel } from "@/components/AssistantPanel";
import { ChecklistView } from "@/components/ChecklistView";
import { StepNavigator } from "@/components/StepNavigator";
import { getProtocol } from "@/data/protocols";
import { useCase } from "@/hooks/useCases";
import type { ChecklistType, SurgicalCase } from "@/lib/types";
import styles from "../../app.module.css";

type Tab = "overview" | "steps" | "checklists" | "assistant";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "steps", label: "Steps" },
  { id: "checklists", label: "Checklists" },
  { id: "assistant", label: "Assistant" },
];

export default function CasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { caseData, ready, patchCase } = useCase(id);
  const [tab, setTab] = useState<Tab>("assistant");

  const update = useCallback(
    (updater: (c: SurgicalCase) => SurgicalCase) => {
      patchCase(id, updater);
    },
    [id, patchCase],
  );

  if (!ready) {
    return (
      <div className={styles.app}>
        <main className={styles.main}>
          <p className={styles.loading}>Loading case…</p>
        </main>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className={styles.app}>
        <main className={`${styles.main} ${styles.notFound}`}>
          <p>Case not found.</p>
          <Link href="/">← Back to today</Link>
        </main>
      </div>
    );
  }

  const protocol = getProtocol(caseData.procedureId);

  const toggleChecklist = (type: ChecklistType, itemId: string, done: boolean) => {
    update((c) => ({
      ...c,
      checklists: {
        ...c.checklists,
        [type]: {
          ...c.checklists[type],
          [itemId]: { done, at: new Date().toISOString() },
        },
      },
    }));
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <Link href="/" className={styles.backLink}>
          ← Today
        </Link>
        <div className={styles.caseHeader}>
          <h1>{protocol?.name ?? "Case"}</h1>
          <p className={styles.caseMeta}>
            {caseData.patientInitials} · {caseData.age}
            {caseData.sex} · {caseData.orRoom} · {caseData.scheduledTime}
          </p>
          {caseData.alerts.length > 0 ? (
            <div className={styles.alertList}>
              {caseData.alerts.map((a) => (
                <span
                  key={a.id}
                  className={`${styles.alert} ${
                    a.severity === "critical"
                      ? styles.alertCritical
                      : a.severity === "warning"
                        ? styles.alertWarning
                        : styles.alertInfo
                  }`}
                >
                  {a.label}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.tabs} role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`${styles.tab} ${tab === t.id ? styles.tabActive : ""}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className={styles.tabContent}>
          {tab === "overview" ? (
            <div className={styles.overviewGrid}>
              <article className={styles.infoCard}>
                <h3>Surgeon</h3>
                <p>{caseData.surgeon}</p>
              </article>
              <article className={styles.infoCard}>
                <h3>Specialty</h3>
                <p>{protocol?.specialty ?? "—"}</p>
              </article>
              <article className={styles.infoCard}>
                <h3>Est. duration</h3>
                <p>{protocol?.estimatedMinutes ?? "—"} minutes</p>
              </article>
              <article className={styles.infoCard}>
                <h3>Current phase</h3>
                <p>{caseData.phase.replace("_", " ")}</p>
              </article>
              <article className={styles.infoCard}>
                <h3>Protocol steps</h3>
                <p>
                  {caseData.completedSteps.length} / {protocol?.steps.length ?? 0}{" "}
                  completed
                </p>
              </article>
            </div>
          ) : null}

          {tab === "steps" ? (
            <StepNavigator
              caseData={caseData}
              onStepChange={(index) =>
                update((c) => ({ ...c, currentStepIndex: index }))
              }
              onCompleteStep={(stepId) =>
                update((c) => ({
                  ...c,
                  completedSteps: c.completedSteps.includes(stepId)
                    ? c.completedSteps
                    : [...c.completedSteps, stepId],
                }))
              }
              onPhaseChange={(phase) => update((c) => ({ ...c, phase }))}
            />
          ) : null}

          {tab === "checklists" ? (
            <div className={styles.checklistStack}>
              <ChecklistView
                caseData={caseData}
                type="pre_op"
                onToggle={(itemId, done) =>
                  toggleChecklist("pre_op", itemId, done)
                }
              />
              <ChecklistView
                caseData={caseData}
                type="timeout"
                onToggle={(itemId, done) =>
                  toggleChecklist("timeout", itemId, done)
                }
              />
              <ChecklistView
                caseData={caseData}
                type="closing"
                onToggle={(itemId, done) =>
                  toggleChecklist("closing", itemId, done)
                }
              />
            </div>
          ) : null}

          {tab === "assistant" ? <AssistantPanel caseData={caseData} /> : null}
        </div>
      </main>
    </div>
  );
}
