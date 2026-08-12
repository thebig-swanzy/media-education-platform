import Link from "next/link";
import { listForumPosts } from "@/lib/community/queries";

export default async function ForumPage() {
  const posts = await listForumPosts();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-2xl font-semibold mb-6">Discussion Forum</h1>
      {posts.length === 0 ? (
        <p className="text-muted-foreground">No posts yet — be the first to start a discussion.</p>
      ) : (
        <ul className="space-y-3">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/community/forum/${p.id}`} className="glass rounded-lg p-4 block hover:opacity-90 transition">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{p.title}</p>
                  <span className="text-xs text-muted-foreground">{p._count.replies} replies</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {p.category} · by {p.user.name}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
