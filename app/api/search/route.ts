import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchAll } from "@/lib/search";

const querySchema = z.object({
  q: z.string().min(1).max(200),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export async function GET(req: NextRequest) {
  const parsed = querySchema.safeParse(
    Object.fromEntries(req.nextUrl.searchParams)
  );

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { q, limit } = parsed.data;
  const results = await searchAll(q, limit ?? 20);

  return NextResponse.json({ query: q, results });
}
