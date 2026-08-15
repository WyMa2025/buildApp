import type { PatientAlert, SurgicalCase } from "@/lib/types";
import { getProtocol } from "@/data/protocols";
import { getReadiness } from "@/hooks/useCases";
import Link from "next/link";
import styles from "./CaseCard.module.css";

const PHASE_LABELS: Record<SurgicalCase["phase"], string> = {
  PRE_OP: "Pre-op",
  TIMEOUT: "Time-out",
  INTRAOP: "Intra-op",
  CLOSING: "Closing",
  POST_OP: "Post-op",
};

export function CaseCard({ caseData }: { caseData: SurgicalCase }) {
  const protocol = getProtocol(caseData.procedureId);
  const readiness = getReadiness(caseData);

  return (
    <Link href={`/cases/${caseData.id}`} className={styles.card}>
      <div className={styles.top}>
        <div>
          <p className={styles.time}>{caseData.scheduledTime}</p>
          <h3 className={styles.procedure}>{protocol?.name ?? "Unknown"}</h3>
        </div>
        <span className={styles.or}>{caseData.orRoom}</span>
      </div>
      <p className={styles.patient}>
        {caseData.patientInitials} · {caseData.age}
        {caseData.sex} · {caseData.surgeon}
      </p>
      {caseData.alerts.length > 0 ? (
        <div className={styles.alerts}>
          {caseData.alerts.slice(0, 2).map((a) => (
            <AlertChip key={a.id} alert={a} />
          ))}
        </div>
      ) : null}
      <div className={styles.footer}>
        <span className={styles.phase}>{PHASE_LABELS[caseData.phase]}</span>
        <div className={styles.progressWrap}>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${readiness}%` }}
            />
          </div>
          <span className={styles.progressLabel}>{readiness}% ready</span>
        </div>
      </div>
    </Link>
  );
}

function AlertChip({ alert }: { alert: PatientAlert }) {
  return (
    <span className={`${styles.alert} ${styles[alert.severity]}`}>
      {alert.label}
    </span>
  );
}
