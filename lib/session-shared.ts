export const SESSION_COOKIE = "imanuel_session";

const DEV_SECRET = "imanuel-canteen-dev-secret-change-me";

export function sessionSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET must be set in production.");
    }
    return new TextEncoder().encode(DEV_SECRET);
  }
  return new TextEncoder().encode(secret);
}
