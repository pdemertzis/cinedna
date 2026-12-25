import { afterEach, beforeEach, expect, test, vi } from "vitest";

const kv = { get: vi.fn() };
const createClient = vi.fn(() => kv);
vi.mock("@vercel/kv", () => ({ createClient }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("KV_REST_API_URL", "https://redis.example");
  vi.stubEnv("KV_REST_API_TOKEN", "x");
  kv.get.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test("returns what Redis has", async () => {
  const { tryKv } = await import("@/lib/kv");
  kv.get.mockResolvedValue("value");
  expect(await tryKv((c) => c.get("k"))).toBe("value");
});

test("a Redis that is down is asked once, then left alone for a minute", async () => {
  const { tryKv } = await import("@/lib/kv");
  kv.get.mockRejectedValue(new Error("down"));
  await tryKv((c) => c.get("k"));
  await tryKv((c) => c.get("k"));
  expect(kv.get).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(60_001);
  await tryKv((c) => c.get("k"));
  expect(kv.get).toHaveBeenCalledTimes(2);
});

test("a Redis that hangs costs less than a second", async () => {
  const { tryKv } = await import("@/lib/kv");
  kv.get.mockReturnValue(new Promise(() => {}));
  const answer = tryKv((c) => c.get("k"));
  await vi.advanceTimersByTimeAsync(800);
  expect(await answer).toBeUndefined();
});

test("the rate limit still holds without Redis", async () => {
  vi.stubEnv("KV_REST_API_URL", "");
  const { rateLimit } = await import("@/lib/rateLimit");
  const results = [];
  for (let i = 0; i < 4; i++) results.push((await rateLimit("ip", { limit: 3 })).success);
  expect(results).toEqual([true, true, true, false]);
});
