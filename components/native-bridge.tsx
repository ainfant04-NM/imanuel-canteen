"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Capacitor } from "@capacitor/core";

const ROOTS = new Set(["/home", "/menu", "/orders", "/profile", "/admin"]);

/**
 * Small Android polish layer: status-bar colour, system back behaviour and
 * safe handling of the app's root screens.
 */
export function NativeBridge() {
  const pathname = usePathname();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let cleanup: (() => void) | undefined;
    let disposed = false;

    (async () => {
      try {
        const { StatusBar, Style } = await import("@capacitor/status-bar");
        await StatusBar.setOverlaysWebView({ overlay: false });
        await StatusBar.setBackgroundColor({ color: "#174B35" });
        await StatusBar.setStyle({ style: Style.Dark });
      } catch {
        // The status bar plugin is optional on iOS/web.
      }

      try {
        const { App } = await import("@capacitor/app");
        const listener = await App.addListener(
          "backButton",
          ({ canGoBack }) => {
            if (window.location.pathname.startsWith("/orders/")) {
              window.location.assign("/orders");
              return;
            }
            if (canGoBack && !ROOTS.has(window.location.pathname)) {
              window.history.back();
              return;
            }
            App.minimizeApp();
          },
        );
        if (!disposed) cleanup = () => listener.remove();
      } catch {
        // ignore on unsupported platforms
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [pathname]);

  return null;
}
