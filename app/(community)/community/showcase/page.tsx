import { listShowcase } from "@/lib/community/queries";

export default async function ShowcasePage() {
  const submissions = await listShowcase();

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-2xl font-semibold mb-6">Student Showcase</h1>
      {submissions.length === 0 ? (
        <p className="text-muted-foreground">No submissions yet — share your work to be featured here.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {submissions.map((s) => (
            <div key={s.id} className="glass rounded-lg p-4">
              <p className="font-medium">{s.title}</p>
              <p className="text-sm text-muted-foreground">by {s.user.name}</p>
              {s.description && <p className="text-sm mt-2">{s.description}</p>}
              <p className="text-xs text-muted-foreground mt-2">{s.likes} likes</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
