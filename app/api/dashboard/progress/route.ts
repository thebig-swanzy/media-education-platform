import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { upsertLessonProgress } from "@/lib/dashboard/queries";

const bodySchema = z.object({
  lessonId: z.string().min(1),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]),
  lastPositionSeconds: z.number().int().min(0).default(0),
});

export async function POST(req: NextRequest) {
  const user = await requireCurrentUser().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { lessonId, status, lastPositionSeconds } = parsed.data;
  const progress = await upsertLessonProgress(user.id, lessonId, status, lastPositionSeconds);

  return NextResponse.json({ progress });
}
