import { createHash } from "node:crypto";

export const DEVICE_COOKIE_NAME = "sv_device";
export const DAILY_CREATION_LIMIT = 3;
export const DAY_MS = 24 * 60 * 60 * 1000;

interface RateEntry {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __svidankaRateLimit?: Map<string, RateEntry>;
};

const store =
  globalForRateLimit.__svidankaRateLimit ??
  (globalForRateLimit.__svidankaRateLimit = new Map<string, RateEntry>());

export function getClientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const first = vercelForwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "local";
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function parseDeviceCookie(request: Request): string | null {
  const rawCookie = request.headers.get("cookie");
  if (!rawCookie) return null;
  for (const part of rawCookie.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const name = part.slice(0, eqIdx).trim();
    if (name !== DEVICE_COOKIE_NAME) continue;
    const value = part.slice(eqIdx + 1).trim();
    if (/^[A-Za-z0-9_-]{12,64}$/.test(value)) {
      return value;
    }
  }
  return null;
}

export function buildDeviceCookieHeader(deviceId: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${DEVICE_COOKIE_NAME}=${deviceId}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${secure}`;
}

function getExpectedHost(request: Request): string | null {
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.split(",")[0]?.trim();
  return host ? host.toLowerCase() : null;
}

function isSameHostUrl(rawUrl: string, expectedHost: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.host.toLowerCase() === expectedHost
    );
  } catch {
    return false;
  }
}

/** Rejects cross-site mutating requests via Origin/Referer/Sec-Fetch-Site checks. */
export function checkSameOrigin(request: Request): Response | null {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ error: "Запрос отклонён" }, { status: 403 });
  }

  const expectedHost = getExpectedHost(request);
  const origin = request.headers.get("origin");

  if (origin) {
    if (!expectedHost || !isSameHostUrl(origin, expectedHost)) {
      return Response.json({ error: "Запрос отклонён" }, { status: 403 });
    }
    return null;
  }

  if (process.env.NODE_ENV === "production") {
    const referer = request.headers.get("referer");
    if (!expectedHost || !referer || !isSameHostUrl(referer, expectedHost)) {
      return Response.json({ error: "Запрос отклонён" }, { status: 403 });
    }
  }

  return null;
}

/**
 * Fixed-window IP rate limiter.
 * shortcut: in-memory per-instance store, upgrade to Redis if multi-region strict limits are needed.
 */
export function rateLimit(
  request: Request,
  bucket: string,
  limit: number,
  windowMs: number,
): Response | null {
  const now = Date.now();
  if (store.size > 1000) {
    for (const [k, entry] of store) {
      if (entry.resetAt <= now) store.delete(k);
    }
  }

  const key = `${bucket}:${getClientIp(request)}`;
  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (existing.count >= limit) {
    const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return Response.json(
      { error: "Слишком много запросов. Попробуй чуть позже." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  existing.count += 1;
  return null;
}
