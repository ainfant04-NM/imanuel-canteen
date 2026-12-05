"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/ui/submit-button";

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, {});

  return (
    <div>
      <form action={formAction} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className="text-sm font-medium text-ink-soft">
            Full name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Aarav Kumar"
            className="w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-base text-ink placeholder:text-ink-faint/70 focus:border-turmeric focus:outline-none"
          />
        </div>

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
            placeholder="21CS003"
            className="w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-base uppercase text-ink placeholder:normal-case placeholder:text-ink-faint/70 focus:border-turmeric focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="pin" className="text-sm font-medium text-ink-soft">
              Choose a PIN
            </label>
            <input
              id="pin"
              name="pin"
              type="password"
              required
              inputMode="numeric"
              autoComplete="new-password"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="4–6 digits"
              className="w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-base text-ink placeholder:text-ink-faint/70 focus:border-turmeric focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="confirm" className="text-sm font-medium text-ink-soft">
              Confirm PIN
            </label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              required
              inputMode="numeric"
              autoComplete="new-password"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="Repeat it"
              className="w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-base text-ink placeholder:text-ink-faint/70 focus:border-turmeric focus:outline-none"
            />
          </div>
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-xl bg-tomato/10 px-3.5 py-3 text-sm text-tomato-deep"
          >
            {state.error}
          </p>
        ) : null}

        <SubmitButton pendingLabel="Creating account…">
          Create my account
        </SubmitButton>
      </form>

      <p className="mt-5 text-center text-sm text-ink-soft">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-ink underline decoration-turmeric decoration-2 underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
