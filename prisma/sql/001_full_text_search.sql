-- Full-text search setup for the Media Education Platform.
-- Postgres full-text search (tsvector/tsquery) is the "cheap path" from
-- the architecture doc — sufficient until content volume or search UX
-- needs (typo-tolerance, instant-as-you-type, faceting) justify moving
-- to Algolia/Meilisearch, at which point only lib/search/postgres.ts
-- needs to be swapped out.
--
-- Apply with: npx prisma db execute --file prisma/sql/001_full_text_search.sql --schema prisma/schema.prisma
-- (Prisma's schema.prisma can't express expression indexes or SQL
-- functions directly, so this lives as a plain SQL file applied
-- alongside `prisma migrate`.)

-- Expression (functional) GIN indexes — no extra generated columns or
-- triggers needed, since to_tsvector('english', ...) is IMMUTABLE.

CREATE INDEX IF NOT EXISTS idx_course_fts ON "Course"
  USING GIN (to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, '')));

CREATE INDEX IF NOT EXISTS idx_tutorial_fts ON "Tutorial"
  USING GIN (to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, '') || ' ' || coalesce(category, '')));

CREATE INDEX IF NOT EXISTS idx_resource_fts ON "Resource"
  USING GIN (to_tsvector('english', coalesce(title, '') || ' ' || coalesce(category, '')));

CREATE INDEX IF NOT EXISTS idx_software_fts ON "SoftwareEntry"
  USING GIN (to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(category, '')));

CREATE INDEX IF NOT EXISTS idx_faq_fts ON "Faq"
  USING GIN (to_tsvector('english', coalesce(question, '') || ' ' || coalesce(answer, '') || ' ' || coalesce(category, '')));

-- Unified search function across all DB-backed content types.
-- Blog is intentionally excluded here: blog posts live in the CMS
-- (Sanity/Strapi), not Postgres, so blog search is merged in at the
-- application layer — see lib/search/cms.ts and lib/search/index.ts.

CREATE OR REPLACE FUNCTION search_content(search_query text, result_limit int DEFAULT 20)
RETURNS TABLE (
  id text,
  content_type text,
  title text,
  snippet text,
  slug text,
  rank real
) AS $$
  SELECT id, 'course'::text, title, description,
         slug,
         ts_rank(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, '')), plainto_tsquery('english', search_query))
  FROM "Course"
  WHERE to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, '')) @@ plainto_tsquery('english', search_query)

  UNION ALL

  SELECT id, 'tutorial'::text, title, left(content, 200),
         slug,
         ts_rank(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, '') || ' ' || coalesce(category, '')), plainto_tsquery('english', search_query))
  FROM "Tutorial"
  WHERE to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, '') || ' ' || coalesce(category, '')) @@ plainto_tsquery('english', search_query)

  UNION ALL

  SELECT id, 'resource'::text, title, category,
         id,
         ts_rank(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(category, '')), plainto_tsquery('english', search_query))
  FROM "Resource"
  WHERE to_tsvector('english', coalesce(title, '') || ' ' || coalesce(category, '')) @@ plainto_tsquery('english', search_query)

  UNION ALL

  SELECT id, 'software'::text, name, description,
         id,
         ts_rank(to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(category, '')), plainto_tsquery('english', search_query))
  FROM "SoftwareEntry"
  WHERE to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(category, '')) @@ plainto_tsquery('english', search_query)

  UNION ALL

  SELECT id, 'faq'::text, question, left(answer, 200),
         id,
         ts_rank(to_tsvector('english', coalesce(question, '') || ' ' || coalesce(answer, '') || ' ' || coalesce(category, '')), plainto_tsquery('english', search_query))
  FROM "Faq"
  WHERE to_tsvector('english', coalesce(question, '') || ' ' || coalesce(answer, '') || ' ' || coalesce(category, '')) @@ plainto_tsquery('english', search_query)

  ORDER BY rank DESC
  LIMIT result_limit;
$$ LANGUAGE sql STABLE;
