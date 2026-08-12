import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db/prisma";

export default async function FavoritesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: { course: true, lesson: true, tutorial: true, resource: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-2xl font-semibold mb-6">Favorites</h1>
      {favorites.length === 0 ? (
        <p className="text-muted-foreground">
          Nothing saved yet — favorite a course, lesson, tutorial, or resource to see it here.
        </p>
      ) : (
        <ul className="space-y-3">
          {favorites.map((f) => (
            <li key={f.id} className="glass rounded-lg p-4">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                {f.contentType}
              </span>
              <p className="font-medium">
                {f.course?.title ?? f.lesson?.title ?? f.tutorial?.title ?? f.resource?.title}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
