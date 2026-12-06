"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  ExternalLink,
  Loader2,
  Smartphone,
  Send,
  ShieldAlert,
} from "lucide-react";
import type { NotificationView, PushTokenSummary } from "@/lib/types";
import { cn, formatDay, formatTime } from "@/lib/format";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
  sendTestPushAction,
} from "@/app/actions/admin";
import { nativePushSupported, registerDeviceForPush } from "@/lib/push-client";

export function AdminNotificationsClient({
  notifications,
  push,
}: {
  notifications: NotificationView[];
  push: PushTokenSummary;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [deviceMessage, setDeviceMessage] = useState<string | null>(null);
  const unread = notifications.filter((item) => !item.readAt).length;

  async function markRead(id: string) {
    setBusy(id);
    setMessage(null);
    const result = await markNotificationReadAction(id);
    setBusy(null);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    window.dispatchEvent(new Event("imanuel:notifications"));
    router.refresh();
  }

  async function markAll() {
    setBusy("all");
    setMessage(null);
    const result = await markAllNotificationsReadAction();
    setBusy(null);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    window.dispatchEvent(new Event("imanuel:notifications"));
    router.refresh();
  }

  async function testPush() {
    setBusy("test");
    setMessage(null);
    const result = await sendTestPushAction();
    setBusy(null);
    setMessage(result.message);
    window.dispatchEvent(new Event("imanuel:notifications"));
    router.refresh();
  }

  async function enableDevice() {
    setBusy("device");
    setDeviceMessage(null);
    const result = await registerDeviceForPush();
    setBusy(null);
    if (!result.ok) {
      setDeviceMessage(result.reason);
      return;
    }
    setDeviceMessage(
      "Permission granted. The device token will be saved as soon as Firebase returns it.",
    );
    setTimeout(() => router.refresh(), 2500);
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Order alerts</p>
          <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
            Notifications
          </h1>
          <p className="mt-2 text-sm text-muted">
            {unread > 0 ? `${unread} unread` : "Everything is caught up"} ·{" "}
            {notifications.length} total records
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={testPush}
            disabled={busy === "test"}
            className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 bg-white px-3.5 py-2.5 text-xs font-semibold text-forest shadow-soft disabled:opacity-60"
          >
            {busy === "test" ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
            ) : (
              <Send className="size-3.5" aria-hidden />
            )}
            Send test
          </button>
          <button
            type="button"
            onClick={markAll}
            disabled={busy === "all" || unread === 0}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
          >
            {busy === "all" ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
            ) : (
              <CheckCheck className="size-3.5" aria-hidden />
            )}
            Mark all read
          </button>
        </div>
      </header>

      {message ? (
        <p
          role="status"
          className="mt-4 rounded-2xl border border-forest/10 bg-white px-4 py-3 text-sm text-forest shadow-soft"
        >
          {message}
        </p>
      ) : null}

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.5fr_0.5fr]">
        <section className="overflow-hidden rounded-[22px] border border-forest/8 bg-white shadow-soft">
          {notifications.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <BellOff className="mx-auto size-8 text-muted" aria-hidden />
              <p className="mt-3 font-display text-lg font-bold text-forest">
                No notifications yet
              </p>
              <p className="mt-1 text-sm text-muted">
                A record appears here for every new student order.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-forest/6">
              {notifications.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    "flex gap-3 px-4 py-3",
                    !item.readAt && "bg-mist/25",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full",
                      item.readAt
                        ? "bg-ivory text-muted"
                        : "bg-forest text-white",
                    )}
                  >
                    <Bell className="size-3.5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-forest">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[10px] tabular-nums text-muted">
                        {formatTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">
                      {item.body}
                    </p>
                    <div className="mt-1.5 flex items-center gap-3">
                      <span className="text-[10px] text-muted/80">
                        {formatDay(item.createdAt)}
                      </span>
                      {item.orderId ? (
                        <Link
                          href={`/admin/orders/${item.orderId}`}
                          className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-pine"
                        >
                          Open order
                          <ExternalLink className="size-2.5" aria-hidden />
                        </Link>
                      ) : null}
                      {!item.readAt ? (
                        <button
                          type="button"
                          onClick={() => markRead(item.id)}
                          disabled={busy === item.id}
                          className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-muted hover:text-forest disabled:opacity-50"
                        >
                          {busy === item.id ? (
                            <Loader2 className="size-2.5 animate-spin" aria-hidden />
                          ) : (
                            <Check className="size-2.5" aria-hidden />
                          )}
                          Mark read
                        </button>
                      ) : (
                        <span className="text-[10px] text-muted/70">Read</span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-3">
          <section className="rounded-[22px] border border-forest/8 bg-white p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-full",
                  push.configured
                    ? "bg-mist text-forest"
                    : "bg-danger/10 text-danger",
                )}
              >
                <Smartphone className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-semibold text-forest">Android push</p>
                <p className="text-[10px] text-muted">
                  {push.configured ? "Firebase configured" : "Firebase missing"}
                </p>
              </div>
            </div>
            <dl className="mt-3 space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <dt className="text-muted">Admin devices</dt>
                <dd className="font-semibold text-forest">{push.total}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Android tokens</dt>
                <dd className="font-semibold text-forest">{push.android}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Channel</dt>
                <dd className="font-semibold text-forest">Canteen Orders</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={enableDevice}
              disabled={busy === "device"}
              className="btn-primary mt-3 w-full py-2.5 text-xs disabled:opacity-60"
            >
              {busy === "device" ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
              ) : (
                <Smartphone className="size-3.5" aria-hidden />
              )}
              Enable on this device
            </button>
            {deviceMessage ? (
              <p className="mt-2 text-[10px] leading-relaxed text-muted">
                {deviceMessage}
              </p>
            ) : null}
            {!nativePushSupported() ? (
              <p className="mt-2 text-[10px] leading-relaxed text-muted">
                Push registration only runs inside the installed Android app.
              </p>
            ) : null}
          </section>

          <section className="rounded-[22px] border border-forest/8 bg-white p-4 shadow-soft">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-forest">
              <ShieldAlert className="size-3.5 text-amber" aria-hidden />
              Setup checklist
            </p>
            <ol className="mt-2 space-y-1.5 text-[10px] leading-relaxed text-muted">
              <li>1. Firebase Admin credentials on the server.</li>
              <li>2. google-services.json in the Android app folder.</li>
              <li>3. Install the APK and sign in as staff.</li>
              <li>4. Allow notifications when Android asks.</li>
            </ol>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              Order records are saved even when Firebase is not configured, so
              nothing is lost.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
