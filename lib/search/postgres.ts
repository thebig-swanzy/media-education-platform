import { prisma } from "@/lib/db/prisma";
import type { SearchResult, SearchResultType } from "./types";

interface SearchContentRow {
  id: string;
  content_type: string;
  title: string;
  snippet: string | null;
  slug: string;
  rank: number;
}

const URL_BUILDERS: Record<string, (row: SearchContentRow) => string> = {
  course: (row) => `/courses/${row.slug}`,
  tutorial: (row) => `/tutorials/${row.slug}`,
  resource: (row) => `/resources/${row.id}`,
  software: (row) => `/software/${row.id}`,
  faq: (row) => `/faqs/${row.id}`,
};

/**
 * Full-text search over DB-backed content (courses, tutorials, resources,
 * software, FAQs) via the `search_content` Postgres function defined in
 * prisma/sql/001_full_text_search.sql. Ranked with ts_rank.
 *
 * This is the piece to replace with an Algolia/Meilisearch client if the
 * platform outgrows Postgres FTS — everything else in lib/search/ and the
 * API route is unaffected, since they only depend on SearchResult[].
 */
export async function searchPostgresContent(
  query: string,
  limit = 20
): Promise<SearchResult[]> {
  if (!query.trim()) return [];

  const rows = await prisma.$queryRaw<SearchContentRow[]>`
    SELECT * FROM search_content(${query}, ${limit})
  `;

  return rows.map((row) => ({
    id: row.id,
    type: row.content_type as SearchResultType,
    title: row.title,
    snippet: row.snippet ?? "",
    url: URL_BUILDERS[row.content_type]?.(row) ?? "#",
    rank: row.rank,
  }));
}
