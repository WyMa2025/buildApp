"use client";

import { CaseCard } from "@/components/CaseCard";
import { useCases } from "@/hooks/useCases";
import styles from "./app.module.css";

export default function HomePage() {
  const { cases, ready, reset } = useCases();

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const inProgress = cases.filter((c) => c.phase === "INTRAOP").length;
  const preOp = cases.filter((c) => c.phase === "PRE_OP").length;

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <span className={styles.icon} aria-hidden>
            🩺
          </span>
          <div>
            <p className={styles.kicker}>Surgery Assistant</p>
            <h1>Today&apos;s Cases</h1>
          </div>
        </div>
        <p className={styles.subtitle}>{today}</p>
        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{cases.length}</span>
            <span className={styles.statLabel}>Scheduled</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{inProgress}</span>
            <span className={styles.statLabel}>In OR</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{preOp}</span>
            <span className={styles.statLabel}>Pre-op</span>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {!ready ? (
          <p className={styles.loading}>Loading cases…</p>
        ) : (
          <section>
            <div className={styles.sectionHeader}>
              <h2>Case list</h2>
              <p>Tap a case to open steps, checklists, and AI assistant</p>
            </div>
            <div className={styles.toolbar}>
              <button type="button" className={styles.resetBtn} onClick={reset}>
                Reset demo data
              </button>
            </div>
            <div className={styles.caseList}>
              {cases.map((c) => (
                <CaseCard key={c.id} caseData={c} />
              ))}
            </div>
          </section>
        )}
      </main>

      <nav className={styles.bottomNav} aria-label="Main">
        <button type="button" className={`${styles.navButton} ${styles.navActive}`}>
          <span className={styles.navIcon}>📋</span>
          <span>Today</span>
        </button>
        <button type="button" className={styles.navButton} disabled title="Coming soon">
          <span className={styles.navIcon}>📊</span>
          <span>Analytics</span>
        </button>
      </nav>

      <aside className={styles.installHint}>
        <strong>Add to Home Screen:</strong> Share → Add to Home Screen for OR use
      </aside>
    </div>
  );
}
