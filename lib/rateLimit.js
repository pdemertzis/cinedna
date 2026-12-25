import { tryKv } from "@/lib/kv";

const localHits = new Map(); // key -> timestamps, used while Redis is away

function countLocally(key, now, windowMs) {
  if (localHits.size > 5000) localHits.clear(); // keep memory bounded
  const hits = (localHits.get(key) ?? []).filter((time) => time > now - windowMs);
  hits.push(now);
  localHits.set(key, hits);
  return hits.length;
}

/**
 * Sliding-window rate limit, shared between server instances through Redis.
 * Without Redis each instance counts on its own.
 * @returns {Promise<{ success: boolean }>}
 */
export async function rateLimit(identifier, { limit = 10, windowSeconds = 60 } = {}) {
  const key = `rl:${identifier}`;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  const shared = await tryKv(async (kv) => {
    const [, , , count] = await kv
      .multi()
      .zremrangebyscore(key, 0, now - windowMs)
      .zadd(key, { score: now, member: `${now}-${Math.random()}` })
      .expire(key, windowSeconds + 1)
      .zcard(key)
      .exec();
    return count;
  });

  return { success: (shared ?? countLocally(key, now, windowMs)) <= limit };
}

/**
 * Helper: extract a consistent identifier from a Next.js request.
 * Uses x-forwarded-for (Vercel sets this), falls back to "anonymous".
 */
export function getIdentifier(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "anonymous";
  return `ip:${ip}`;
}
