/**
 * Shared contract every AI provider implementation must satisfy.
 * UI components and API routes depend ONLY on this interface —
 * never on a vendor SDK directly — so the active provider can be
 * swapped via configuration without touching calling code.
 */

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatContext {
  /** e.g. retrieved tutorial/course snippets to ground recommendations */
  retrievedContent?: string[];
  /** free-form platform system prompt (site knowledge, tone, etc.) */
  systemPrompt?: string;
}

export interface ChatResponse {
  content: string;
  provider: string;
  model: string;
}

export interface ChatProvider {
  /** Machine-readable provider id, matches AI_PROVIDER env values */
  readonly id: string;
  sendMessage(
    messages: ChatMessage[],
    context?: ChatContext
  ): Promise<ChatResponse>;
}
