import { NextResponse } from "next/server";
import { listShowcase } from "@/lib/community/queries";

export async function GET() {
  const submissions = await listShowcase();
  return NextResponse.json({ submissions });
}
