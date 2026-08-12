import { NextRequest, NextResponse } from "next/server";
import { listForumPosts } from "@/lib/community/queries";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") ?? undefined;
  const posts = await listForumPosts(category);
  return NextResponse.json({ posts });
}
