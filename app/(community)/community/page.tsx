import Link from "next/link";

const SECTIONS = [
  { href: "/community/forum", title: "Discussion Forum", description: "Ask questions, share tips, get feedback." },
  { href: "/community/showcase", title: "Student Showcase", description: "See what other learners are creating." },
  { href: "/community/challenges", title: "Weekly Challenges", description: "Practice prompts with community entries." },
  { href: "/community/qna", title: "Questions & Answers", description: "Quick Q&A distinct from open discussion." },
  { href: "/community/events", title: "Events", description: "Live workshops, critiques, and meetups." },
  { href: "/community/announcements", title: "Announcements", description: "Platform news and updates." },
];

export default function CommunityPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-2xl font-semibold mb-2">Community</h1>
      <p className="text-muted-foreground mb-8">
        Connect with other learners, share your work, and get help.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <Link key={s.href} href={s.href} className="glass rounded-lg p-5 hover:opacity-90 transition">
            <h2 className="font-medium">{s.title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{s.description}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
