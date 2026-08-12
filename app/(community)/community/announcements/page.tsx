import { listAnnouncements } from "@/lib/community/queries";

export default async function AnnouncementsPage() {
  const announcements = await listAnnouncements();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-2xl font-semibold mb-6">Announcements</h1>
      {announcements.length === 0 ? (
        <p className="text-muted-foreground">No announcements yet.</p>
      ) : (
        <ul className="space-y-3">
          {announcements.map((a) => (
            <li key={a.id} className="glass rounded-lg p-4">
              <p className="font-medium">{a.title}</p>
              <p className="text-sm mt-1">{a.body}</p>
              <p className="text-xs text-muted-foreground mt-2">{a.publishedAt.toLocaleDateString()}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
