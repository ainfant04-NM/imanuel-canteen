import "server-only";

import type { Messaging } from "firebase-admin/messaging";

let messagingPromise: Promise<Messaging | null> | undefined;
let serviceAccount: ServiceAccount | null | undefined;

type ServiceAccount = {
  projectId: string;
  clientEmail: string;
  privateKey: string;
};

function normalisePrivateKey(value: string): string {
  return value.includes("\\n") ? value.replace(/\\n/g, "\n") : value;
}

/**
 * FIREBASE_SERVICE_ACCOUNT is the full service-account JSON from the Firebase
 * console. Vercel environment variables are single strings, so it is stored as
 * JSON rather than as a file path.
 */
function getServiceAccount(): ServiceAccount | null {
  if (serviceAccount !== undefined) return serviceAccount;

  serviceAccount = null;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (!raw) return serviceAccount;

  try {
    const parsed = JSON.parse(raw) as {
      project_id?: unknown;
      client_email?: unknown;
      private_key?: unknown;
    };

    if (
      typeof parsed.project_id === "string" &&
      typeof parsed.client_email === "string" &&
      typeof parsed.private_key === "string"
    ) {
      serviceAccount = {
        projectId: parsed.project_id,
        clientEmail: parsed.client_email,
        privateKey: normalisePrivateKey(parsed.private_key),
      };
    } else {
      console.error(
        "FIREBASE_SERVICE_ACCOUNT is missing project_id, client_email or private_key.",
      );
    }
  } catch {
    console.error("FIREBASE_SERVICE_ACCOUNT is not valid JSON.");
  }

  return serviceAccount;
}

export function isPushConfigured(): boolean {
  if (getServiceAccount()) return true;
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return true;
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY,
  );
}

async function initialiseMessaging(): Promise<Messaging | null> {
  if (!isPushConfigured()) return null;

  try {
    const { initializeApp, getApps, cert } = await import("firebase-admin/app");
    const { getMessaging } = await import("firebase-admin/messaging");

    if (getApps().length === 0) {
      const account = getServiceAccount();

      if (account) {
        initializeApp({
          credential: cert({
            projectId: account.projectId,
            clientEmail: account.clientEmail,
            privateKey: account.privateKey,
          }),
        });
      } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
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

    return getMessaging();
  } catch (error) {
    console.error("Firebase Admin initialisation failed", error);
    return null;
  }
}

export function getFirebaseMessaging(): Promise<Messaging | null> {
  // Share one initialisation attempt across concurrent requests on a warm
  // serverless instance, so a second order cannot see a half-initialised app.
  messagingPromise ??= initialiseMessaging();
  return messagingPromise;
}
