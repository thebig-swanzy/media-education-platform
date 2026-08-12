import { NextResponse } from "next/server";
import { listAnnouncements } from "@/lib/community/queries";

export async function GET() {
  const announcements = await listAnnouncements();
  return NextResponse.json({ announcements });
}
