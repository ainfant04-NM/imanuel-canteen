import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getUnreadNotificationCount } from "@/lib/data";
import { isPushConfigured } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const unread = await getUnreadNotificationCount(Number(session.userId));
  return NextResponse.json({ unread, pushConfigured: isPushConfigured() });
}
