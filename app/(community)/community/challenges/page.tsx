import { listActiveChallenges } from "@/lib/community/queries";

export default async function ChallengesPage() {
  const challenges = await listActiveChallenges();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-2xl font-semibold mb-6">Weekly Challenges</h1>
      {challenges.length === 0 ? (
        <p className="text-muted-foreground">No active challenges right now — check back soon.</p>
      ) : (
        <ul className="space-y-3">
          {challenges.map((c) => (
            <li key={c.id} className="glass rounded-lg p-4">
              <p className="font-medium">{c.title}</p>
              <p className="text-sm text-muted-foreground mt-1">{c.description}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {c._count.entries} entries · closes {c.endDate.toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
