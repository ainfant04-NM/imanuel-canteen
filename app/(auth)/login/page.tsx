import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next =
    typeof params.next === "string" && params.next.startsWith("/")
      ? params.next
      : undefined;

  return (
    <>
      <p className="text-sm font-medium text-ink-soft">Imanuel Canteen</p>
      <h1 className="mt-1 font-display text-4xl font-bold tracking-tight">
        Welcome back
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Sign in with your college roll number and PIN.
      </p>
      <div className="mt-7">
        <LoginForm next={next} />
      </div>
    </>
  );
}
