import { NextResponse } from "next/server";
import { db } from "@/src/prisma/db";
import { getSession } from "@/lib/auth";
import { isPushConfigured } from "@/lib/firebase-admin";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PLATFORMS = new Set(["ANDROID", "IOS", "WEB"]);

async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tokens = await db.orm.public.PushToken
    .select("id", "platform", "lastSeenAt")
    .where((token) => token.userId.eq(Number(session.userId)))
    .all();

  return NextResponse.json({
    configured: isPushConfigured(),
    total: tokens.length,
    android: tokens.filter((token) => token.platform === "ANDROID").length,
    tokens: tokens.map((token) => ({
      id: String(token.id),
      platform: token.platform,
      lastSeenAt: token.lastSeenAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(
    clientKey(request, `push-token:${session.userId}`),
    20,
    10 * 60 * 1000,
  );
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many token updates." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const payload = body as { token?: unknown; platform?: unknown };
  const token = typeof payload.token === "string" ? payload.token.trim() : "";
  const platform =
    typeof payload.platform === "string" ? payload.platform.toUpperCase() : "ANDROID";

  if (token.length < 20 || token.length > 4096) {
    return NextResponse.json({ error: "Invalid device token" }, { status: 400 });
  }
  if (!PLATFORMS.has(platform)) {
    return NextResponse.json({ error: "Invalid platform" }, { status: 400 });
  }

  const existing = await db.orm.public.PushToken
    .where((row) => row.token.eq(token))
    .first();

  if (existing) {
    await db.orm.public.PushToken.where({ id: existing.id }).update({
      userId: Number(session.userId),
      platform: platform as "ANDROID" | "IOS" | "WEB",
    });
  } else {
    await db.orm.public.PushToken.create({
      userId: Number(session.userId),
      token,
      platform: platform as "ANDROID" | "IOS" | "WEB",
    });
  }

  return NextResponse.json({ ok: true, configured: isPushConfigured() });
}

export async function DELETE(request: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const token =
    typeof (body as { token?: unknown }).token === "string"
      ? ((body as { token: string }).token ?? "").trim()
      : "";

  if (!token) {
    return NextResponse.json({ error: "Token is required" }, { status: 400 });
  }

  const existing = await db.orm.public.PushToken
    .where((row) => row.token.eq(token))
    .first();

  if (!existing) {
    return NextResponse.json({ ok: true });
  }
  if (existing.userId !== Number(session.userId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.orm.public.PushToken.where({ id: existing.id }).delete();
  return NextResponse.json({ ok: true });
}
