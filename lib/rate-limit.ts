type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/**
 * Small process-local limiter for server actions and API routes.
 *
 * Serverless instances do not share memory, so this is a first line of
 * defence rather than a distributed guarantee. Put a managed limiter (Upstash,
 * Vercel Firewall, Cloudflare) in front of public auth endpoints at scale.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { ok: true; remaining: number } | { ok: false; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: Math.max(0, limit - 1) };
  }

  if (bucket.count >= limit) {
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  bucket.count += 1;
  return { ok: true, remaining: Math.max(0, limit - bucket.count) };
}

export function clientKey(request: Request | Headers, suffix: string): string {
  const headers = request instanceof Headers ? request : request.headers;
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headers.get("x-real-ip") || "local";
  return `${ip}:${suffix}`;
}

export function clearRateLimit(key: string): void {
  buckets.delete(key);
}
