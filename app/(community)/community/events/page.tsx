import { listUpcomingEvents } from "@/lib/community/queries";

export default async function EventsPage() {
  const events = await listUpcomingEvents();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-2xl font-semibold mb-6">Events</h1>
      {events.length === 0 ? (
        <p className="text-muted-foreground">No upcoming events scheduled.</p>
      ) : (
        <ul className="space-y-3">
          {events.map((e) => (
            <li key={e.id} className="glass rounded-lg p-4">
              <p className="font-medium">{e.title}</p>
              <p className="text-sm text-muted-foreground mt-1">{e.description}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {e.date.toLocaleString()} · {e.locationOrLink}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
