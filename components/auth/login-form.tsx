"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/ui/submit-button";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(loginAction, {});

  return (
    <div>
      <form action={formAction} className="space-y-4">
        {next ? <input type="hidden" name="next" value={next} /> : null}

        <div className="space-y-1.5">
          <label htmlFor="rollNo" className="text-sm font-medium text-ink-soft">
            Roll number
          </label>
          <input
            id="rollNo"
            name="rollNo"
            type="text"
            required
            autoComplete="username"
            autoCapitalize="characters"
            placeholder="21CS001"
            className="w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-base text-ink placeholder:text-ink-faint/70 focus:border-turmeric focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pin" className="text-sm font-medium text-ink-soft">
            PIN
          </label>
          <input
            id="pin"
            name="pin"
            type="password"
            required
            inputMode="numeric"
            autoComplete="current-password"
            pattern="[0-9]*"
            maxLength={6}
            placeholder="4–6 digits"
            className="w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-base tracking-[0.3em] text-ink placeholder:tracking-normal placeholder:text-ink-faint/70 focus:border-turmeric focus:outline-none"
          />
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-xl bg-tomato/10 px-3.5 py-3 text-sm text-tomato-deep"
          >
            {state.error}
          </p>
        ) : null}

        <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
      </form>

      <p className="mt-5 text-center text-sm text-ink-soft">
        New here?{" "}
        <Link href="/register" className="font-semibold text-ink underline decoration-turmeric decoration-2 underline-offset-4">
          Create an account
        </Link>
      </p>

      <div className="mt-8 rounded-2xl border border-dashed border-ink/15 px-4 py-3 text-xs leading-relaxed text-ink-soft">
        <p className="font-semibold text-ink">Demo access</p>
        <p>Student: 21CS001, PIN 1234</p>
        <p>Staff: admin, PIN 4321</p>
      </div>
    </div>
  );
}
