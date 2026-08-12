import { NextResponse } from "next/server";
import { listActiveChallenges } from "@/lib/community/queries";

export async function GET() {
  const challenges = await listActiveChallenges();
  return NextResponse.json({ challenges });
}
