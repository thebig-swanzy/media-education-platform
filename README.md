# Media Education Platform

Next.js + TypeScript + Tailwind scaffold for a media education platform
(courses, tutorials, AI chatbot, community, student dashboard, search,
newsletter). See `/docs` in your project notes for the full architecture
document this scaffold implements.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in real keys
npm run dev
```

## Structure

- `app/(marketing)` — public site: home, courses, tutorials, blog, resources, software, FAQs, contact
- `app/(dashboard)` — authenticated student dashboard: progress, favorites, certificates
- `app/(community)` — forum, showcase, challenges, Q&A, events, announcements
- `app/(auth)` — sign-in / sign-up
- `app/api` — route handlers (chat, search, courses, dashboard, community, newsletter, contact, payments)
- `components/` — organized by domain, plus `ui/` for shared primitives
- `lib/ai/` — **AI provider abstraction.** Switch providers via `AI_PROVIDER` in `.env` — no code or UI changes needed. See `lib/ai/index.ts`.
- `lib/db/`, `lib/auth/`, `lib/search/`, `lib/payments/`, `lib/validation/` — framework-agnostic domain logic

## Community

Forum, Student Showcase, Weekly Challenges, Q&A, Events, Announcements —
all six sections from the spec, each with a public read path and (where
applicable) an auth-gated write path:

| Section | Read (public) | Write (auth-gated) |
|---|---|---|
| Forum | `GET /api/community/forum`, `/community/forum/[postId]` page | `POST /api/community/forum/create`, `.../[postId]/reply` |
| Showcase | `GET /api/community/showcase` | `POST .../submit`, `POST .../[id]/like` |
| Challenges | `GET /api/community/challenges` (active only) | `POST .../[id]/enter` (rejects entries outside the challenge window) |
| Q&A | `GET /api/community/qna` | `POST .../ask` |
| Events | `GET /api/community/events` (upcoming only) | — (admin-authored, no student write path) |
| Announcements | `GET /api/community/announcements` | — (admin-authored) |

- `lib/community/queries.ts` is the data layer all of the above calls into
- Pages under `app/(community)/community/*` render server-side straight
  from the query layer (no client fetch needed for reads)
- `middleware.ts` protects exactly the write endpoints listed above —
  everything else in Community is intentionally browsable without an account
- The forum thread page and showcase page don't yet have client-side
  reply/submit forms wired to their POST endpoints — the API is ready,
  the interactive form components are the next step

## Student Dashboard

- `app/(dashboard)/dashboard` — overview: enrolled courses with real
  progress bars, continue-watching, favorites, certificates
- `app/(dashboard)/dashboard/favorites`, `.../certificates` — dedicated views
- `lib/dashboard/queries.ts` — the data layer:
  - `getDashboardOverview(userId)` — enrollments + per-course completion %, continue-watching, favorites, certificates, fetched in parallel
  - `upsertLessonProgress(...)` — call this as learners watch; automatically issues a certificate the moment every lesson in a course is marked `COMPLETED` (see `maybeIssueCertificate`)
  - `toggleFavorite(...)` — one function handles favoriting/unfavoriting across all four content types
- `app/api/dashboard/progress`, `.../favorites`, `.../certificates` — the API surface those pages and any client-side lesson player would call
- Certificate PDFs are stubbed (`certificateUrl` is a placeholder path) —
  wire up real generation (e.g. `pdf-lib`) + upload to Cloudinary/Supabase
  Storage before this ships

## Auth (Clerk)

- `middleware.ts` protects `/dashboard`, dashboard APIs, community write
  endpoints, and payments routes; everything else stays public
- `app/(auth)/sign-in`, `app/(auth)/sign-up` — Clerk's hosted components
  (catch-all routes, required by Clerk for its internal steps like MFA)
- `app/api/webhooks/clerk/route.ts` — keeps our `User` table in sync with
  Clerk on `user.created` / `user.updated` / `user.deleted`. Point a
  webhook at this URL from the Clerk dashboard, subscribed to those three
  events, and copy the signing secret into `CLERK_WEBHOOK_SECRET`.
- `lib/auth/current-user.ts` — `getCurrentUser()` / `requireCurrentUser()`,
  the helpers everything else (dashboard, community writes) should call
  rather than touching Clerk's `auth()` directly. Includes a lazy-create
  fallback for the rare case a request beats the webhook.

## Search

Postgres full-text search across courses, tutorials, resources, software,
and FAQs, plus a merge point for CMS-backed blog search:

- `prisma/sql/001_full_text_search.sql` — GIN indexes and a `search_content()`
  SQL function. Apply after your first migration:
  ```bash
  npx prisma db execute --file prisma/sql/001_full_text_search.sql --schema prisma/schema.prisma
  ```
- `lib/search/postgres.ts` — queries `search_content()`, ranked by `ts_rank`
- `lib/search/cms.ts` — placeholder for blog search once Sanity/Strapi is wired up
- `lib/search/index.ts` — `searchAll(query)` merges both sources; this is
  also what `/api/chat` calls to ground chatbot recommendations in real
  catalog content rather than letting the model invent course/tutorial names
- `app/api/search/route.ts` — `GET /api/search?q=...`

If content volume or search UX needs (typo-tolerance, instant-as-you-type,
faceted filters) outgrow Postgres FTS, swap `lib/search/postgres.ts` for an
Algolia/Meilisearch client — `SearchResult` is the only shared contract.

## Switching AI providers

Set `AI_PROVIDER=claude` or `AI_PROVIDER=openai` in your environment and
redeploy. All chatbot code calls `getAIProvider()` from `lib/ai/index.ts`,
never a vendor SDK directly, so this is the only place the choice lives.
