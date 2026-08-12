import { listQuestions } from "@/lib/community/queries";

export default async function QnaPage() {
  const questions = await listQuestions();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-2xl font-semibold mb-6">Questions & Answers</h1>
      {questions.length === 0 ? (
        <p className="text-muted-foreground">No questions yet.</p>
      ) : (
        <ul className="space-y-3">
          {questions.map((q) => (
            <li key={q.id} className="glass rounded-lg p-4">
              <p className="font-medium">{q.question}</p>
              <p className="text-xs text-muted-foreground mt-1">
                asked by {q.user.name} · {q.answered ? "answered" : "awaiting answer"}
              </p>
              {q.answer && <p className="mt-2 text-sm">{q.answer}</p>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
