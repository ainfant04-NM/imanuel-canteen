"use server";

import { redirect } from "next/navigation";
import { db } from "@/src/prisma/db";
import {
  createSession,
  destroySession,
  hashPin,
  verifyPin,
} from "@/lib/auth";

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

  if (!rollNo || !/^\d{4,6}$/.test(pin)) {
    return { error: "Enter your roll number and 4–6 digit PIN." };
  }

  const user = await db.orm.public.User
    .where((row) => row.rollNo.ilike(rollNo))
    .first();

  if (!user || !(await verifyPin(pin, user.pinHash))) {
    return { error: "That roll number and PIN don't match. Try again." };
  }

  await createSession({
    userId: String(user.id),
    name: user.name,
    rollNo: user.rollNo,
    role: user.role,
  });

  redirect(next ?? (user.role === "ADMIN" ? "/admin" : "/menu"));
}

export async function registerAction(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const rollNo = String(formData.get("rollNo") ?? "").trim().toUpperCase();
  const pin = String(formData.get("pin") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (name.length < 2) {
    return { error: "Tell us your name so the counter can call it out." };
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

  redirect("/menu");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}
