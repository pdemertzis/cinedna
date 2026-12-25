import { createClient } from "@vercel/kv";
import * as Sentry from "@sentry/nextjs";

// Redis only saves time here, so it must never cost any. The stock client
// retries an unreachable server five times (over 4 seconds per call); this one
// tries once, briefly, and then leaves Redis alone for a minute.
const TIMEOUT_MS = 800;
const PAUSE_MS = 60_000;

let client = null;
let pausedUntil = 0;

function getClient() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  client ??= createClient({ url, token, retry: false });
  return client;
}

/**
 * Runs `run(kv)` and returns its result, or undefined when Redis is missing,
 * slow or down.
 */
export async function tryKv(run) {
  if (Date.now() < pausedUntil) return undefined;
  const kv = getClient();
  if (!kv) return undefined;

  let timer;
  try {
    return await Promise.race([
      run(kv),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Redis timed out")), TIMEOUT_MS);
      }),
    ]);
  } catch (error) {
    pausedUntil = Date.now() + PAUSE_MS;
    console.error("Redis unavailable, continuing without it:", error);
    Sentry.captureException(error);
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}
