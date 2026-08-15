import {
  answerAssistantQuery,
  buildCaseContext,
  formatAssistantReply,
  getNextStepResponse,
} from "@/lib/assistant";
import type { AssistantResponse, SurgicalCase } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";

interface ChatBody {
  caseId: string;
  message?: string;
  caseSnapshot?: SurgicalCase;
}

async function tryLlmResponse(
  caseData: SurgicalCase,
  message: string,
): Promise<AssistantResponse | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const context = buildCaseContext(caseData);
  const fallback = answerAssistantQuery(caseData, message);

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: `You are a surgical workflow assistant. You provide decision SUPPORT only — never definitive diagnosis or dosing. Always tell the surgeon to verify against local protocol.

Case context:
${context}

Ground your answer in the case context. If unsure, say so. Keep responses concise and actionable.`,
          },
          { role: "user", content: message },
        ],
      }),
    });

    if (!res.ok) return fallback;

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return fallback;

    return {
      message: content,
      warnings: ["Verify against local institutional protocol"],
      sources: fallback.sources,
    };
  } catch {
    return fallback;
  }
}

export async function POST(request: NextRequest) {
  let body: ChatBody;
  try {
    body = (await request.json()) as ChatBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const surgicalCase = body.caseSnapshot;
  if (!surgicalCase) {
    return NextResponse.json({ error: "caseSnapshot required" }, { status: 400 });
  }

  const message = body.message?.trim() || "what's next";

  let response: AssistantResponse;
  const llm = await tryLlmResponse(surgicalCase, message);
  if (llm) {
    response = llm;
  } else if (
    !message ||
    message.toLowerCase().includes("next") ||
    message === "?"
  ) {
    response = getNextStepResponse(surgicalCase);
  } else {
    response = answerAssistantQuery(surgicalCase, message);
  }

  return NextResponse.json({
    ...response,
    formatted: formatAssistantReply(response),
  });
}

export async function GET(request: NextRequest) {
  const caseId = request.nextUrl.searchParams.get("caseId");
  if (!caseId) {
    return NextResponse.json({ error: "caseId required" }, { status: 400 });
  }
  return NextResponse.json({
    hint: "POST with caseSnapshot and message for assistant chat",
  });
}
