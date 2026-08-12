import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { enterChallenge } from "@/lib/community/queries";

const bodySchema = z.object({ mediaUrl: z.string().url() });

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireCurrentUser().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { id } = await params;
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  try {
    const entry = await enterChallenge(id, user.id, parsed.data.mediaUrl);
    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "CHALLENGE_CLOSED") {
      return NextResponse.json({ error: "This challenge is not currently open." }, { status: 400 });
    }
    throw err;
  }
}
