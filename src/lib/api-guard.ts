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

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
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
