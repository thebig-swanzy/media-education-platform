import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { submitShowcase } from "@/lib/community/queries";

const bodySchema = z.object({
  title: z.string().min(1).max(150),
  mediaUrl: z.string().url(),
  description: z.string().max(2000).optional(),
});

export async function POST(req: NextRequest) {
  const user = await requireCurrentUser().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const submission = await submitShowcase(
    user.id,
    parsed.data.title,
    parsed.data.mediaUrl,
    parsed.data.description
  );
  return NextResponse.json({ submission }, { status: 201 });
}
