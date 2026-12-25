const hits = new Map(); // key -> timestamps of recent requests

/**
 * Sliding-window rate limit. Each server instance counts on its own, which is
 * enough to stop a runaway script from burning through our TMDB quota.
 */
export function rateLimit(identifier, { limit = 10, windowSeconds = 60 } = {}) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  const recent = (hits.get(identifier) ?? []).filter((time) => time > now - windowSeconds * 1000);
  recent.push(now);
  hits.set(identifier, recent);
  return { success: recent.length <= limit };
}

/** The visitor's IP address, as Vercel reports it. */
export function getIdentifier(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return `ip:${forwarded ? forwarded.split(",")[0].trim() : "anonymous"}`;
}
