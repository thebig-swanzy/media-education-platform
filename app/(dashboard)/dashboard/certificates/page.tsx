import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db/prisma";

export default async function CertificatesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const certificates = await prisma.certificate.findMany({
    where: { userId: user.id },
    include: { course: true },
    orderBy: { issuedAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-2xl font-semibold mb-6">Certificates</h1>
      {certificates.length === 0 ? (
        <p className="text-muted-foreground">
          Complete a course to earn your first certificate — it's issued automatically
          the moment your last lesson is marked complete.
        </p>
      ) : (
        <ul className="space-y-3">
          {certificates.map((c) => (
            <li key={c.id} className="glass rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="font-medium">{c.course.title}</p>
                <p className="text-sm text-muted-foreground">
                  Issued {c.issuedAt.toLocaleDateString()}
                </p>
              </div>
              <a href={c.certificateUrl} className="text-primary hover:underline text-sm">
                Download
              </a>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
