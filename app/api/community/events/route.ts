import { NextResponse } from "next/server";
import { listUpcomingEvents } from "@/lib/community/queries";

export async function GET() {
  const events = await listUpcomingEvents();
  return NextResponse.json({ events });
}
