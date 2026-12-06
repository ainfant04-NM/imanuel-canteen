"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/src/prisma/db";
import {
  createSession,
  destroySession,
  hashPin,
  verifyPin,
} from "@/lib/auth";
import { clearRateLimit, clientKey, rateLimit } from "@/lib/rate-limit";

export type AuthState = { error?: string };

function safeNext(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.startsWith("/login") || value.startsWith("/register")) return null;
  return value;
}

export async function loginAction(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const rollNo = String(formData.get("rollNo") ?? "").trim();
  const pin = String(formData.get("pin") ?? "");
  const next = safeNext(formData.get("next"));

  const key = clientKey(await headers(), `login:${rollNo.toLowerCase()}`);
  const limited = rateLimit(key, 6, 10 * 60 * 1000);
  if (!limited.ok) {
    return {
      error: `Too many sign-in attempts. Try again in ${limited.retryAfterSeconds}s.`,
    };
  }

  if (!rollNo || !/^\d{4,6}$/.test(pin)) {
    return { error: "Enter your roll number and 4–6 digit PIN." };
  }

  const user = await db.orm.public.User
    .where((row) => row.rollNo.ilike(rollNo))
    .first();

  if (!user || !(await verifyPin(pin, user.pinHash))) {
    return { error: "That roll number and PIN don't match. Try again." };
  }

  clearRateLimit(key);

  await createSession({
    userId: String(user.id),
    name: user.name,
    rollNo: user.rollNo,
    role: user.role,
  });

  redirect(
    next ?? (user.role === "ADMIN" ? "/admin" : "/home"),
  );
}

export async function registerAction(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const limited = rateLimit(clientKey(await headers(), "register"), 5, 30 * 60 * 1000);
  if (!limited.ok) {
    return {
      error: `Too many accounts from this network. Try again in ${limited.retryAfterSeconds}s.`,
    };
  }

  const name = String(formData.get("name") ?? "").trim();
  const rollNo = String(formData.get("rollNo") ?? "").trim().toUpperCase();
  const pin = String(formData.get("pin") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (name.length < 2 || name.length > 80) {
    return { error: "Tell us your name (2–80 characters)." };
  }
  if (!/^[A-Z0-9]{4,12}$/.test(rollNo)) {
    return { error: "Roll number should be 4–12 letters or digits." };
  }
  if (!/^\d{4,6}$/.test(pin)) {
    return { error: "Choose a 4–6 digit PIN." };
  }
  if (pin !== confirm) {
    return { error: "The two PINs don't match." };
  }

  const existing = await db.orm.public.User
    .where((row) => row.rollNo.ilike(rollNo))
    .first();

  if (existing) {
    return { error: "That roll number already has an account. Log in instead." };
  }

  const user = await db.orm.public.User.create({
    name,
    rollNo,
    pinHash: await hashPin(pin),
    role: "STUDENT",
  });

  await createSession({
    userId: String(user.id),
    name: user.name,
    rollNo: user.rollNo,
    role: user.role,
  });

  redirect("/home");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}
