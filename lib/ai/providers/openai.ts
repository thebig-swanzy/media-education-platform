import OpenAI from "openai";
import type { ChatProvider, ChatMessage, ChatContext, ChatResponse } from "../types";

const DEFAULT_MODEL = process.env.OPENAI_MODEL ?? "gpt-4o";

export class OpenAIProvider implements ChatProvider {
  readonly id = "openai";
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async sendMessage(
    messages: ChatMessage[],
    context?: ChatContext
  ): Promise<ChatResponse> {
    const systemPrompt = buildSystemPrompt(context);

    const response = await this.client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    });

    return {
      content: response.choices[0]?.message?.content ?? "",
      provider: this.id,
      model: DEFAULT_MODEL,
    };
  }
}

function buildSystemPrompt(context?: ChatContext): string {
  const base =
    context?.systemPrompt ??
    "You are the learning assistant for a media education platform covering photography, videography, editing, journalism, and AI-powered content creation. Recommend relevant tutorials, courses, and software, and help troubleshoot editing problems for learners from beginner to advanced.";

  if (!context?.retrievedContent?.length) return base;

  return `${base}\n\nRelevant platform content:\n${context.retrievedContent.join("\n---\n")}`;
}
