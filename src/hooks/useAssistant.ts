"use client";

import { useCallback, useState } from "react";
import type { AssistantMessage, AssistantResponse, SurgicalCase } from "@/lib/types";
import { formatAssistantReply, getNextStepResponse } from "@/lib/assistant";

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useAssistant(caseData: SurgicalCase | undefined) {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const pushMessage = useCallback(
    (role: "user" | "assistant", content: string, extra?: Partial<AssistantMessage>) => {
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role,
          content,
          at: new Date().toISOString(),
          ...extra,
        },
      ]);
    },
    [],
  );

  const respondLocal = useCallback(
    (response: AssistantResponse) => {
      pushMessage("assistant", formatAssistantReply(response), {
        warnings: response.warnings,
        sources: response.sources,
      });
    },
    [pushMessage],
  );

  const ask = useCallback(
    async (text: string) => {
      if (!caseData) return;
      const trimmed = text.trim();
      if (!trimmed) return;

      pushMessage("user", trimmed);
      setLoading(true);

      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            caseId: caseData.id,
            message: trimmed,
            caseSnapshot: caseData,
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as AssistantResponse & {
            formatted: string;
          };
          pushMessage("assistant", data.formatted, {
            warnings: data.warnings,
            sources: data.sources,
          });
        } else {
          const local = getNextStepResponse(caseData);
          respondLocal(local);
        }
      } catch {
        const { answerAssistantQuery } = await import("@/lib/assistant");
        respondLocal(answerAssistantQuery(caseData, trimmed));
      } finally {
        setLoading(false);
      }
    },
    [caseData, pushMessage, respondLocal],
  );

  const whatsNext = useCallback(() => {
    void ask("What's next?");
  }, [ask]);

  const briefMe = useCallback(() => {
    void ask("Brief me for pre-op");
  }, [ask]);

  return { messages, loading, ask, whatsNext, briefMe, setMessages };
}
