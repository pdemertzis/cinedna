import { beforeEach, describe, expect, it, vi } from "vitest";
import { DNA_TYPES } from "@/lib/dna";

const store = new Map();
vi.stubEnv("KV_REST_API_URL", "https://redis.example");
vi.stubEnv("KV_REST_API_TOKEN", "test");
vi.mock("@vercel/kv", () => ({
  createClient: () => ({
    get: async (key) => store.get(key) ?? null,
    set: async (key, value) => void store.set(key, structuredClone(value)),
    multi() {
      const results = [];
      const step = (run) => (...args) => (results.push(run(...args)), chain);
      const chain = {
        zremrangebyscore: step(() => 0),
        zadd: step((key) => (store.set(key, (store.get(key) ?? 0) + 1), 1)),
        expire: step(() => 1),
        zcard: step((key) => store.get(key)),
        exec: async () => results,
      };
      return chain;
    },
  }),
}));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }),
}));

const { POST } = await import("@/app/api/recommend/route");

// A small TMDB: input films 1-5 are epics, 100+ is the catalogue.
const EPIC = [12, 18, 37];
const movie = (id, genres, extra = {}) => ({
  id,
  title: `Film ${id}`,
  original_title: `Film ${id}`,
  release_date: `${1950 + (id % 70)}-01-01`,
  vote_average: 6.6 + (id % 20) / 10,
  vote_count: 500,
  genre_ids: genres,
  genres: genres.map((g) => ({ id: g })),
  ...extra,
});
const PAIRS = [...new Set(Object.values(DNA_TYPES).flatMap((d) => d.pool_queries.map(String)))];
const catalogue = PAIRS.flatMap((pair, i) =>
  Array.from({ length: 30 }, (_, j) => movie(100 + i * 30 + j, pair.split(",").map(Number), { release_date: `${1950 + j * 2}-01-01` })),
);
let calls;
let tmdbDown;

beforeEach(() => {
  store.clear();
  calls = [];
  tmdbDown = false;
  process.env.TMDB_API_KEY = "test";
  vi.stubGlobal("fetch", async (input) => {
    const url = new URL(input);
    calls.push(url);
    if (tmdbDown) return new Response("down", { status: 503 });
    if (url.pathname.endsWith("/discover/movie")) {
      const wanted = url.searchParams.get("with_genres").split(",").map(Number);
      const from = url.searchParams.get("primary_release_date.gte") ?? "0";
      const to = url.searchParams.get("primary_release_date.lte") ?? "9999";
      const hits = catalogue.filter(
        (m) => wanted.every((g) => m.genre_ids.includes(g)) && m.release_date >= from && m.release_date <= to,
      );
      const page = Number(url.searchParams.get("page"));
      return Response.json({
        results: hits.slice((page - 1) * 20, page * 20),
        total_pages: Math.max(1, Math.ceil(hits.length / 20)),
      });
    }
    if (url.pathname.endsWith("/search/movie")) {
      return Response.json({ results: [movie(9, [35]), movie(1, EPIC, { title: "Epic" })] });
    }
    const id = Number(url.pathname.split("/").pop());
    return Response.json({
      ...(catalogue.find((m) => m.id === id) ?? movie(id, EPIC)),
      credits: { crew: [{ job: "Director", name: `Director ${id % 7}` }] },
      keywords: { keywords: [{ id: id % 11, name: `keyword ${id % 11}` }] },
      recommendations: { results: [] },
    });
  });
});

async function recommend(body) {
  const response = await POST(
    new Request("http://test/api/recommend", { method: "POST", body: JSON.stringify(body) }),
  );
  return { status: response.status, body: await response.json() };
}
const epics = [1, 2, 3].map((id) => ({ id, title: `Film ${id}` }));

describe("POST /api/recommend", () => {
  it("finds a film for every archetype in every era", async () => {
    for (const lockedDnaKey of Object.keys(DNA_TYPES)) {
      for (const era of ["all", "classic", "modern", "new"]) {
        const { status, body } = await recommend({ films: epics, era, lockedDnaKey });
        expect(status, `${lockedDnaKey} / ${era}`).toBe(200);
        expect(body.film.id).toBeGreaterThanOrEqual(100);
      }
    }
  });

  it("stays inside the chosen era, also for labels saved by older versions", async () => {
    const ranges = { classic: [0, 1979], Κλασικές: [0, 1979], modern: [1980, 1999], Modern: [1980, 1999], new: [2000, 9999] };
    for (const [era, [from, to]] of Object.entries(ranges)) {
      for (let i = 0; i < 5; i++) {
        const { body } = await recommend({ films: epics, era });
        const film = catalogue.find((m) => m.id === body.film.id);
        const year = Number(film.release_date.slice(0, 4));
        expect(year, era).toBeGreaterThanOrEqual(from);
        expect(year, era).toBeLessThanOrEqual(to);
      }
    }
  });

  it("keeps the quality bar when the pool comes from cache", async () => {
    await recommend({ films: epics });
    for (let i = 0; i < 20; i++) {
      const { body } = await recommend({ films: epics });
      const film = catalogue.find((m) => m.id === body.film.id);
      expect(film.vote_average).toBeGreaterThanOrEqual(7.5);
    }
  });

  it("uses the chosen film's id and never searches by title", async () => {
    await recommend({ films: epics });
    expect(calls.some((url) => url.pathname.endsWith("/search/movie"))).toBe(false);
  });

  it("still accepts bare titles from results saved by older versions", async () => {
    const { status, body } = await recommend({ films: ["Epic"] });
    expect(status).toBe(200);
    expect(body.dnaKey).toBe("ea"); // the exact title match, not the first hit
  });

  it("does not repeat input or already shown films", async () => {
    const first = await recommend({ films: epics });
    for (let i = 0; i < 20; i++) {
      const { body } = await recommend({ films: epics, excludeIds: [first.body.film.id] });
      expect(body.film.id).not.toBe(first.body.film.id);
    }
  });

  it("makes few TMDB calls once the pool is cached", async () => {
    await recommend({ films: epics });
    calls = [];
    await recommend({ films: epics });
    expect(calls.length).toBeLessThanOrEqual(35); // 3 inputs + 30 shortlist + 2 for the pick
  });

  it("answers errors in the visitor's language", async () => {
    expect((await recommend({ films: [] })).body.error).toMatch(/ταινίες/);
    expect((await recommend({ films: [], lang: "en" })).body.error).toMatch(/films/);
    tmdbDown = true;
    expect((await recommend({ films: epics, lang: "en" })).status).toBe(500);
  });
});
