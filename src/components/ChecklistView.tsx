"use client";

import { getChecklist } from "@/data/protocols";
import type { ChecklistType, SurgicalCase } from "@/lib/types";
import styles from "./ChecklistView.module.css";

interface ChecklistViewProps {
  caseData: SurgicalCase;
  type: ChecklistType;
  onToggle: (itemId: string, done: boolean) => void;
}

export function ChecklistView({ caseData, type, onToggle }: ChecklistViewProps) {
  const template = getChecklist(type);
  const state = caseData.checklists[type];
  const doneCount = template.items.filter((i) => state[i.id]?.done).length;

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2>{template.title}</h2>
        <span className={styles.count}>
          {doneCount}/{template.items.length}
        </span>
      </div>
      <ul className={styles.list}>
        {template.items.map((item) => {
          const checked = state[item.id]?.done ?? false;
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`${styles.item} ${checked ? styles.done : ""}`}
                onClick={() => onToggle(item.id, !checked)}
              >
                <span className={styles.checkbox} aria-hidden>
                  {checked ? "✓" : ""}
                </span>
                <span className={styles.label}>
                  {item.label}
                  {item.required ? (
                    <span className={styles.required}>Required</span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
