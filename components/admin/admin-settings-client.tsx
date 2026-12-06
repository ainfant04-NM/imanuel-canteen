"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Clock, Loader2, Lock, Save, Store } from "lucide-react";
import type { CanteenSettings } from "@/lib/types";
import { changeAdminPinAction, saveSettingsAction } from "@/app/actions/admin";

export function AdminSettingsClient({
  settings,
  name,
  rollNo,
}: {
  settings: CanteenSettings;
  name: string;
  rollNo: string;
}) {
  const [settingsState, settingsAction] = useActionState(saveSettingsAction, {});
  const [pinState, pinAction] = useActionState(changeAdminPinAction, {});

  return (
    <div>
      <header>
        <p className="eyebrow">Canteen controls</p>
        <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-muted">
          Open hours, order availability and the staff PIN.
        </p>
      </header>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-mist text-forest">
              <Store className="size-4" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-forest">
                Canteen settings
              </h2>
              <p className="text-[10px] text-muted">Shown to students on home</p>
            </div>
          </div>

          <form action={settingsAction} className="mt-4 space-y-3">
            <label className="flex items-center justify-between gap-3 rounded-xl border border-forest/8 bg-ivory px-3.5 py-3">
              <span>
                <span className="block text-sm font-semibold text-forest">
                  Accepting orders
                </span>
                <span className="block text-[10px] text-muted">
                  Pause new checkouts instantly without closing the app.
                </span>
              </span>
              <input
                type="checkbox"
                name="acceptingOrders"
                defaultChecked={settings.acceptingOrders}
                className="size-5 accent-forest"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Opens at">
                <input
                  type="time"
                  name="openTime"
                  defaultValue={settings.openTime}
                  required
                  className="field"
                />
              </Field>
              <Field label="Closes at">
                <input
                  type="time"
                  name="closeTime"
                  defaultValue={settings.closeTime}
                  required
                  className="field"
                />
              </Field>
            </div>

            <Field label="Pickup note">
              <textarea
                name="pickupNote"
                rows={3}
                defaultValue={settings.pickupNote}
                required
                className="field resize-none"
              />
            </Field>

            <Field label="Support phone (optional)">
              <input
                name="supportPhone"
                defaultValue={settings.supportPhone}
                placeholder="+91 98765 43210"
                className="field"
              />
            </Field>

            {settingsState.error ? (
              <p className="rounded-xl bg-danger/8 px-3 py-2 text-sm text-danger">
                {settingsState.error}
              </p>
            ) : null}
            {settingsState.success ? (
              <p className="rounded-xl bg-mist px-3 py-2 text-sm text-forest">
                {settingsState.success}
              </p>
            ) : null}

            <SaveButton label="Save settings" />
          </form>
        </section>

        <div className="space-y-4">
          <section className="rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-full bg-mist text-forest">
                <Lock className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-forest">
                  Staff PIN
                </h2>
                <p className="text-[10px] text-muted">
                  Signed in as {name} · {rollNo}
                </p>
              </div>
            </div>

            <form action={pinAction} className="mt-4 space-y-3">
              <Field label="Current PIN">
                <input
                  name="currentPin"
                  type="password"
                  inputMode="numeric"
                  autoComplete="current-password"
                  required
                  pattern="\d{4,6}"
                  className="field"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="New PIN">
                  <input
                    name="newPin"
                    type="password"
                    inputMode="numeric"
                    autoComplete="new-password"
                    required
                    pattern="\d{4,6}"
                    className="field"
                  />
                </Field>
                <Field label="Confirm new PIN">
                  <input
                    name="confirmPin"
                    type="password"
                    inputMode="numeric"
                    autoComplete="new-password"
                    required
                    pattern="\d{4,6}"
                    className="field"
                  />
                </Field>
              </div>

              {pinState.error ? (
                <p className="rounded-xl bg-danger/8 px-3 py-2 text-sm text-danger">
                  {pinState.error}
                </p>
              ) : null}
              {pinState.success ? (
                <p className="rounded-xl bg-mist px-3 py-2 text-sm text-forest">
                  {pinState.success}
                </p>
              ) : null}

              <SaveButton label="Change PIN" icon={<Lock className="size-4" aria-hidden />} />
            </form>
          </section>

          <section className="rounded-[24px] border border-dashed border-forest/15 px-4 py-4 text-xs leading-relaxed text-muted">
            <p className="inline-flex items-center gap-1.5 font-semibold text-forest">
              <Clock className="size-3.5" aria-hidden />
              Safe defaults
            </p>
            <p className="mt-1">
              PINs are hashed with bcrypt. Pickup slots are validated on the
              server, and order prices are recalculated server-side before
              saving. Payment stays offline at the counter.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function SaveButton({
  label,
  icon,
}: {
  label: string;
  icon?: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-primary w-full py-3 text-sm disabled:opacity-60"
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden />
      ) : (
        icon ?? <Save className="size-4" aria-hidden />
      )}
      {pending ? "Saving…" : label}
    </button>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}
