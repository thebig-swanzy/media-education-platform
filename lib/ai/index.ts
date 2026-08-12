import type { ChatProvider } from "./types";
import { ClaudeProvider } from "./providers/claude";
import { OpenAIProvider } from "./providers/openai";

/**
 * Factory that returns the active AI provider based on the AI_PROVIDER
 * environment variable. This is the ONLY place that decides which
 * provider is live — switching models/vendors is a config change
 * (redeploy with a new env var), never a UI or calling-code change.
 *
 * AI_PROVIDER=claude   -> Anthropic Claude
 * AI_PROVIDER=openai   -> OpenAI
 */
let cachedProvider: ChatProvider | null = null;

export function getAIProvider(): ChatProvider {
  if (cachedProvider) return cachedProvider;

  const providerId = process.env.AI_PROVIDER ?? "claude";

  switch (providerId) {
    case "claude":
      cachedProvider = new ClaudeProvider();
      break;
    case "openai":
      cachedProvider = new OpenAIProvider();
      break;
    default:
      throw new Error(
        `Unknown AI_PROVIDER "${providerId}". Expected "claude" or "openai".`
      );
  }

  return cachedProvider;
}

export type { ChatProvider, ChatMessage, ChatContext, ChatResponse } from "./types";
