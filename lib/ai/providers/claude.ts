import Anthropic from "@anthropic-ai/sdk";
import type { ChatProvider, ChatMessage, ChatContext, ChatResponse } from "../types";

const DEFAULT_MODEL = process.env.CLAUDE_MODEL ?? "claude-sonnet-4-6";

export class ClaudeProvider implements ChatProvider {
  readonly id = "claude";
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }

  async sendMessage(
    messages: ChatMessage[],
    context?: ChatContext
  ): Promise<ChatResponse> {
    const systemPrompt = buildSystemPrompt(context);

    const response = await this.client.messages.create({
      model: DEFAULT_MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages
        .filter((m) => m.role !== "system")
        .map((m) => ({ role: m.role, content: m.content })),
    });

    const textBlock = response.content.find((block) => block.type === "text");

    return {
      content: textBlock?.type === "text" ? textBlock.text : "",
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
