import { NextResponse } from "next/server";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { likeShowcase } from "@/lib/community/queries";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireCurrentUser().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { id } = await params;
  const submission = await likeShowcase(id);
  return NextResponse.json({ submission });
}
