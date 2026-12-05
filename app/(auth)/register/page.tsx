import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <p className="text-sm font-medium text-ink-soft">Imanuel Canteen</p>
      <h1 className="mt-1 font-display text-4xl font-bold tracking-tight">
        Join the table
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        One account, then pre-ordering takes about as long as queuing for tea.
      </p>
      <div className="mt-7">
        <RegisterForm />
      </div>
    </>
  );
}
