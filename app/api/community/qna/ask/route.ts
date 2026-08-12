import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { askQuestion } from "@/lib/community/queries";

const bodySchema = z.object({ question: z.string().min(5).max(2000) });

export async function POST(req: NextRequest) {
  const user = await requireCurrentUser().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const question = await askQuestion(user.id, parsed.data.question);
  return NextResponse.json({ question }, { status: 201 });
}
