import { searchPostgresContent } from "./postgres";
import { searchBlog } from "./cms";
import type { SearchResult } from "./types";

export type { SearchResult, SearchResultType } from "./types";

/**
 * Unified search across courses, tutorials, blog, resources, software,
 * and FAQs. Runs the Postgres-backed content search and the CMS blog
 * search in parallel, then merges and re-ranks by relevance.
 *
 * This is also what the AI chatbot's retrieval step calls (see the
 * `retrievedContent` field on ChatContext in lib/ai/types.ts) to ground
 * its tutorial/course recommendations in real catalog content.
 */
export async function searchAll(query: string, limit = 20): Promise<SearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const [dbResults, blogResults] = await Promise.all([
    searchPostgresContent(trimmed, limit),
    searchBlog(trimmed, limit),
  ]);

  return [...dbResults, ...blogResults]
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit);
}
