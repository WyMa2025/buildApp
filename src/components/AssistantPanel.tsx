"use client";

import { useRef, useEffect, useState } from "react";
import { useAssistant } from "@/hooks/useAssistant";
import type { SurgicalCase } from "@/lib/types";
import { getNextStepResponse } from "@/lib/assistant";
import styles from "./AssistantPanel.module.css";

interface AssistantPanelProps {
  caseData: SurgicalCase;
}

export function AssistantPanel({ caseData }: AssistantPanelProps) {
  const { messages, loading, ask, whatsNext, briefMe } = useAssistant(caseData);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const nextStep = getNextStepResponse(caseData);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <section className={styles.section}>
      <article className={styles.nextCard}>
        <p className={styles.nextLabel}>Suggested next action</p>
        <h2>{nextStep.message}</h2>
        {nextStep.action ? <p className={styles.nextAction}>{nextStep.action}</p> : null}
        {nextStep.warnings?.length ? (
          <ul className={styles.warnings}>
            {nextStep.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        ) : null}
        <button type="button" className={styles.whatsNextBtn} onClick={whatsNext}>
          Refresh guidance
        </button>
      </article>

      <div className={styles.quickActions}>
        <button type="button" onClick={whatsNext}>
          What&apos;s next?
        </button>
        <button type="button" onClick={briefMe}>
          Pre-op brief
        </button>
        <button type="button" onClick={() => void ask("bleeding")}>
          Bleeding pathway
        </button>
        <button type="button" onClick={() => void ask("checklist")}>
          Closing counts
        </button>
      </div>

      <div className={styles.chat}>
        {messages.length === 0 ? (
          <p className={styles.empty}>
            Ask the assistant what to do next, request a pre-op briefing, or
            activate a complication pathway.
          </p>
        ) : null}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.bubble} ${msg.role === "user" ? styles.user : styles.assistant}`}
          >
            <pre>{msg.content}</pre>
          </div>
        ))}
        {loading ? <p className={styles.typing}>Assistant thinking…</p> : null}
        <div ref={bottomRef} />
      </div>

      <form
        className={styles.inputRow}
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
          setInput("");
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask: What's next?"
          aria-label="Message to assistant"
        />
        <button type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>

      <p className={styles.disclaimer}>
        Decision support only. Always verify against local institutional protocol.
      </p>
    </section>
  );
}
