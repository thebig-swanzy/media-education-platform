import type { SearchResult } from "./types";

/**
 * Blog search — placeholder pending the CMS choice (Sanity or Strapi).
 * Blog content lives in the CMS, not Postgres, so it can't share the
 * search_content() SQL function; it's queried separately here and
 * merged with DB results in lib/search/index.ts.
 *
 * Sanity example (once wired up):
 *   const results = await sanityClient.fetch(
 *     groq`*[_type == "post" && title match $q + "*"]{ _id, title, slug, excerpt }`,
 *     { q: query }
 *   );
 *
 * Strapi example:
 *   const res = await fetch(`${STRAPI_URL}/api/posts?filters[title][$containsi]=${query}`);
 */
export async function searchBlog(_query: string, _limit = 20): Promise<SearchResult[]> {
  // TODO: implement once the CMS (Sanity/Strapi) is chosen and configured.
  return [];
}
