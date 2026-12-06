import "server-only";

import type { Messaging } from "firebase-admin/messaging";

let cachedMessaging: Messaging | null = null;
let cacheChecked = false;

function normalisePrivateKey(value: string): string {
  return value.includes("\\n") ? value.replace(/\\n/g, "\n") : value;
}

export function isPushConfigured(): boolean {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return true;
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY,
  );
}

export async function getFirebaseMessaging(): Promise<Messaging | null> {
  if (cacheChecked) return cachedMessaging;
  cacheChecked = true;

  if (!isPushConfigured()) return null;

  try {
    const { initializeApp, getApps, cert } = await import("firebase-admin/app");
    const { getMessaging } = await import("firebase-admin/messaging");

    if (getApps().length === 0) {
      if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        initializeApp();
      } else {
        initializeApp({
          credential: cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: normalisePrivateKey(process.env.FIREBASE_PRIVATE_KEY ?? ""),
          }),
        });
      }
    }

    cachedMessaging = getMessaging();
    return cachedMessaging;
  } catch (error) {
    console.error("Firebase Admin initialisation failed", error);
    return null;
  }
}
