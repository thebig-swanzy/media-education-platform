import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAIProvider } from "@/lib/ai";
import type { ChatMessage } from "@/lib/ai/types";
import { searchAll } from "@/lib/search";

const requestSchema = z.object({
  sessionId: z.string().min(1),
  message: z.string().min(1).max(4000),
});

/**
 * In-memory placeholder for session context. Swap for Redis or a
 * `chat_sessions` table before production — this only survives
 * within a single server instance/process.
 */
const sessionStore = new Map<string, ChatMessage[]>();

export async function POST(req: NextRequest) {
  const parsed = requestSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { sessionId, message } = parsed.data;
  const history = sessionStore.get(sessionId) ?? [];
  const messages: ChatMessage[] = [...history, { role: "user", content: message }];

  // Ground the chatbot's recommendations in real catalog content instead
  // of letting the model invent tutorial/course names that don't exist.
  const retrieved = await searchAll(message, 5);
  const retrievedContent = retrieved.map(
    (r) => `[${r.type}] ${r.title}: ${r.snippet} (${r.url})`
  );

  const provider = getAIProvider();
  const response = await provider.sendMessage(messages, { retrievedContent });

  sessionStore.set(sessionId, [
    ...messages,
    { role: "assistant", content: response.content },
  ]);

  return NextResponse.json(response);
}
