import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

/**
 * Routes that require a signed-in user. Everything else (marketing
 * pages, blog, courses catalog, public API reads) stays open — the
 * platform is meant to be browsable without an account.
 */
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/api/dashboard(.*)",
  "/api/community/forum/create",
  "/api/community/forum/(.*)/reply",
  "/api/community/showcase/submit",
  "/api/community/showcase/(.*)/like",
  "/api/community/challenges/(.*)/enter",
  "/api/community/qna/ask",
  "/api/payments(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
