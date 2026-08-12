import { NextResponse } from "next/server";
import { getForumThread } from "@/lib/community/queries";

export async function GET(_req: Request, { params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;
  const thread = await getForumThread(postId);
  if (!thread) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ thread });
}
