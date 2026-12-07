"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";
import { useToast } from "@/components/ui/toast";

/**
 * Registers the admin Android app for FCM and routes notification taps to the
 * exact order. Mounted once inside the admin shell.
 */
export function PushManager() {
  const router = useRouter();
  const { toast } = useToast();
  const started = useRef(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform() || started.current) return;
    started.current = true;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      try {
        const { PushNotifications } = await import("@capacitor/push-notifications");

        if (Capacitor.getPlatform() === "android") {
          try {
            await PushNotifications.createChannel({
              id: "orders",
              name: "Canteen Orders",
              description: "New student orders and live kitchen updates.",
              importance: 5,
              visibility: 1,
              vibration: true,
              lights: true,
              lightColor: "#2F8F5B",
            });
          } catch (error) {
            console.warn("Notification channel setup skipped", error);
          }
        }

        const registration = await PushNotifications.addListener(
          "registration",
          async ({ value }) => {
            try {
              const response = await fetch("/api/admin/push-tokens", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  token: value,
                  platform: Capacitor.getPlatform() === "ios" ? "IOS" : "ANDROID",
                }),
              });
              if (!response.ok && response.status !== 401) {
                console.warn("Push token was not saved", response.status);
              }
            } catch (error) {
              console.warn("Push token upload failed", error);
            }
          },
        );

        const registrationError = await PushNotifications.addListener(
          "registrationError",
          (error) => {
            const detail = String(error.error ?? "").trim();
            console.warn("Push registration error", detail);
            toast(
              detail
                ? `Push registration failed: ${detail.slice(0, 120)}`
                : "Push registration failed. Check the Firebase setup.",
              "error",
            );
          },
        );

        const received = await PushNotifications.addListener(
          "pushNotificationReceived",
          (notification) => {
            const title = notification.title ?? "New canteen order";
            toast(title, "success");
            router.refresh();
          },
        );

        const action = await PushNotifications.addListener(
          "pushNotificationActionPerformed",
          (event) => {
            const data = event.notification.data ?? {};
            const orderId =
              typeof data.orderId === "string" ? data.orderId : "";
            const url =
              typeof data.url === "string" && data.url.startsWith("/")
                ? data.url
                : orderId
                  ? `/admin/orders/${orderId}`
                  : "/admin/orders";
            router.push(url);
            router.refresh();
          },
        );

        cleanup = () => {
          registration.remove();
          registrationError.remove();
          received.remove();
          action.remove();
        };

        const permission = await PushNotifications.checkPermissions();
        let receive = permission.receive;
        if (receive === "prompt" || receive === "prompt-with-rationale") {
          receive = (await PushNotifications.requestPermissions()).receive;
        }
        if (receive === "granted" && !disposed) {
          await PushNotifications.register();
        }
      } catch (error) {
        console.warn("Push setup skipped", error);
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [router, toast]);

  return null;
}
