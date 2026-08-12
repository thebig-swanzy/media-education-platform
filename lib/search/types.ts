export type SearchResultType =
  | "course"
  | "tutorial"
  | "resource"
  | "software"
  | "faq"
  | "blog";

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  snippet: string;
  url: string;
  rank: number;
}
