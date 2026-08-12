import { auth, currentUser as clerkCurrentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db/prisma";
import type { User } from "@prisma/client";

/**
 * Resolves the signed-in Clerk user to our own `User` row (by
 * authProviderId). Returns null if signed out.
 *
 * Normal case: the row already exists because the Clerk webhook
 * (app/api/webhooks/clerk/route.ts) created it on sign-up. The
 * lazy-create fallback below only covers the rare race where a
 * request lands before that webhook has been processed.
 */
export async function getCurrentUser(): Promise<User | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const existing = await prisma.user.findUnique({
    where: { authProviderId: userId },
  });
  if (existing) return existing;

  const clerkUser = await clerkCurrentUser();
  if (!clerkUser) return null;

  return prisma.user.create({
    data: {
      authProviderId: clerkUser.id,
      name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || "New Student",
      email: clerkUser.emailAddresses[0]?.emailAddress ?? `${clerkUser.id}@unknown.local`,
      avatarUrl: clerkUser.imageUrl,
    },
  });
}

/** Throws-on-signed-out variant for routes/actions that require a user. */
export async function requireCurrentUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}
