import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { createForumPost } from "@/lib/community/queries";

const bodySchema = z.object({
  title: z.string().min(3).max(150),
  body: z.string().min(1).max(10000),
  category: z.string().min(1).max(50),
});

export async function POST(req: NextRequest) {
  const user = await requireCurrentUser().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const post = await createForumPost(user.id, parsed.data.title, parsed.data.body, parsed.data.category);
  return NextResponse.json({ post }, { status: 201 });
}
