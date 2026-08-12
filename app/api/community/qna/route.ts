import { NextRequest, NextResponse } from "next/server";
import { listQuestions } from "@/lib/community/queries";

export async function GET(req: NextRequest) {
  const onlyUnanswered = req.nextUrl.searchParams.get("unanswered") === "true";
  const questions = await listQuestions(onlyUnanswered);
  return NextResponse.json({ questions });
}
