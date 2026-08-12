import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getDashboardOverview } from "@/lib/dashboard/queries";
import { ProgressBar } from "@/components/dashboard/progress-bar";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const { enrollments, continueWatching, favorites, certificates } =
    await getDashboardOverview(user.id);

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 space-y-12">
      <div>
        <h1 className="text-2xl font-semibold">Welcome back, {user.name}</h1>
        <p className="mt-1 text-muted-foreground">
          {enrollments.length} course{enrollments.length === 1 ? "" : "s"} · {certificates.length}{" "}
          certificate{certificates.length === 1 ? "" : "s"}
        </p>
      </div>

      <section>
        <h2 className="text-lg font-medium mb-4">Continue Watching</h2>
        {continueWatching.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Nothing in progress — start a lesson to see it here.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {continueWatching.map((p) => (
              <div key={p.id} className="glass rounded-lg p-4">
                <p className="text-sm text-muted-foreground">{p.lesson.course.title}</p>
                <p className="font-medium">{p.lesson.title}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-medium mb-4">Your Courses</h2>
        {enrollments.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            You're not enrolled in any courses yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enrollments.map((e) => (
              <div key={e.id} className="glass rounded-lg p-4">
                <p className="font-medium">{e.course.title}</p>
                <p className="text-sm text-muted-foreground mb-2">
                  {e.completedCount}/{e.totalLessons} lessons
                </p>
                <ProgressBar percent={e.progressPercent} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-medium mb-4">Favorites</h2>
        {favorites.length === 0 ? (
          <p className="text-muted-foreground text-sm">No favorites saved yet.</p>
        ) : (
          <ul className="space-y-2">
            {favorites.map((f) => (
              <li key={f.id} className="text-sm">
                {f.course?.title ?? f.lesson?.title ?? f.tutorial?.title ?? f.resource?.title}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-medium mb-4">Certificates</h2>
        {certificates.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Complete a course to earn your first certificate.
          </p>
        ) : (
          <ul className="space-y-2">
            {certificates.map((c) => (
              <li key={c.id} className="text-sm">
                <a href={c.certificateUrl} className="text-primary hover:underline">
                  {c.course.title} — issued {c.issuedAt.toLocaleDateString()}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
