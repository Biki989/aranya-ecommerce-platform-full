type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/**
 * Small in-memory fixed-window rate limiter. Sufficient for a single API
 * instance; a Redis-backed limiter is the production upgrade path.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    }
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function assertSameOrigin(request: Request) {
  if (!isSameOrigin(request)) {
    throw new Response(JSON.stringify({ error: "Invalid request origin." }), { status: 403 });
  }
}

export function sanitizeText(value: string, max = 5000): string {
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

export function isValidPincode(value: string): boolean {
  return /^[1-9][0-9]{5}$/.test(value);
}

export function isValidPhone(value: string): boolean {
  return /^[6-9][0-9]{9}$/.test(value.replace(/[^\d]/g, ""));
}
