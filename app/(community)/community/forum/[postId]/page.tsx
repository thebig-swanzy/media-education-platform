import { notFound } from "next/navigation";
import { getForumThread } from "@/lib/community/queries";

export default async function ForumThreadPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const { postId } = await params;
  const thread = await getForumThread(postId);
  if (!thread) notFound();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-2xl font-semibold">{thread.title}</h1>
      <p className="text-sm text-muted-foreground mt-1">
        {thread.category} · by {thread.user.name}
      </p>
      <p className="mt-6 whitespace-pre-wrap">{thread.body}</p>

      <h2 className="text-lg font-medium mt-10 mb-4">
        {thread.replies.length} Repl{thread.replies.length === 1 ? "y" : "ies"}
      </h2>
      <ul className="space-y-3">
        {thread.replies.map((r) => (
          <li key={r.id} className="glass rounded-lg p-4">
            <p className="text-sm text-muted-foreground mb-1">{r.user.name}</p>
            <p className="whitespace-pre-wrap">{r.body}</p>
          </li>
        ))}
      </ul>
      {/* Reply form is a client component posting to
          /api/community/forum/[postId]/reply — omitted here to keep this
          page a server component; wire up when building the interactive UI. */}
    </main>
  );
}
