import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { toggleFavorite } from "@/lib/dashboard/queries";
import { prisma } from "@/lib/db/prisma";

const bodySchema = z.object({
  contentType: z.enum(["COURSE", "LESSON", "TUTORIAL", "RESOURCE"]),
  contentId: z.string().min(1),
});

export async function GET() {
  const user = await requireCurrentUser().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: { course: true, lesson: true, tutorial: true, resource: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ favorites });
}

export async function POST(req: NextRequest) {
  const user = await requireCurrentUser().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await toggleFavorite(user.id, parsed.data.contentType, parsed.data.contentId);
  return NextResponse.json(result);
}
