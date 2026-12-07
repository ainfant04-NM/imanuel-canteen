"use client";

import { Capacitor } from "@capacitor/core";

export type DevicePushResult =
  | { ok: true; platform: "android" | "ios" }
  | { ok: false; reason: string };

/**
 * Ask for notification permission and register with FCM.
 *
 * Token delivery happens in the push listener mounted by <PushManager>, which
 * is always present inside the admin shell. This helper is safe to call again
 * from a settings screen.
 */
export async function registerDeviceForPush(): Promise<DevicePushResult> {
  if (!Capacitor.isNativePlatform()) {
    return {
      ok: false,
      reason:
        "Push notifications only work in the installed Android app. Install the APK and sign in as staff.",
    };
  }

  try {
    const { PushNotifications } = await import("@capacitor/push-notifications");
    const current = await PushNotifications.checkPermissions();
    let receive = current.receive;

    if (receive === "prompt" || receive === "prompt-with-rationale") {
      const requested = await PushNotifications.requestPermissions();
      receive = requested.receive;
    }

    if (receive !== "granted") {
      return {
        ok: false,
        reason:
          "Notification permission was denied. Enable notifications for Imanuel Canteen in Android settings.",
      };
    }

    await PushNotifications.register();
    return {
      ok: true,
      platform: Capacitor.getPlatform() === "ios" ? "ios" : "android",
    };
  } catch (error) {
    console.error("Push registration failed", error);
    const detail = error instanceof Error ? error.message : String(error ?? "");

    if (/not implemented/i.test(detail)) {
      return {
        ok: false,
        reason:
          "This installed APK does not include the push plugin. Install the latest Android build.",
      };
    }

    return {
      ok: false,
      reason: detail
        ? `Could not register this device: ${detail}`
        : "Could not register this device. Check the Firebase setup.",
    };
  }
}

export async function unregisterDeviceForPush(token: string): Promise<boolean> {
  try {
    await fetch("/api/admin/push-tokens", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    return true;
  } catch {
    return false;
  }
}

export function nativePushSupported(): boolean {
  return Capacitor.isNativePlatform();
}
