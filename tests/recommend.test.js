import { beforeEach, describe, expect, it, vi } from "vitest";
import { ERAS } from "@/lib/eras";
import { MOODS, suitsMood } from "@/lib/moods";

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
  vote_count: 100 + ((id * 37) % 900),
  genre_ids: genres,
  genres: genres.map((g) => ({ id: g })),
  ...extra,
});
const PAIRS = [...new Set(MOODS.flatMap((mood) => mood.queries.map(String)))];
const catalogue = PAIRS.flatMap((pair, i) =>
  Array.from({ length: 30 }, (_, j) => movie(100 + i * 30 + j, pair.split(",").map(Number), { release_date: `${1950 + j * 2}-01-01` })),
);
let calls;
let tmdbDown;

beforeEach(() => {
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
    new Request("http://test/api/recommend", {
      method: "POST",
      headers: { "x-forwarded-for": String(Math.random()) }, // each call a new visitor: no rate limit
      body: JSON.stringify(body),
    }),
  );
  return { status: response.status, body: await response.json() };
}
const epics = [1, 2, 3].map((id) => ({ id, title: `Film ${id}` }));

const inCatalogue = (film) => catalogue.find((m) => m.id === film.id);

describe("POST /api/recommend", () => {
  it("offers three different films for every mood in every era, inside both", async () => {
    for (const mood of MOODS) {
      for (const era of ERAS) {
        const { status, body } = await recommend({ films: epics, mood: mood.id, era: era.id });
        const label = `${mood.id} / ${era.id}`;
        expect(status, label).toBe(200);
        expect(new Set(body.films.map((film) => film.id)).size, label).toBe(3);
        expect(body.films.map((film) => film.kind), label).toEqual(["safe", "hidden", "surprise"]);
        for (const film of body.films) {
          const source = inCatalogue(film);
          expect(suitsMood({ genreIds: source.genre_ids }, mood), label).toBe(true);
          expect(film.year, label).toBeGreaterThanOrEqual(era.from ?? 0);
          expect(film.year, label).toBeLessThanOrEqual(era.to ?? 9999);
        }
      }
    }
  });

  it("does not let the mood or the era change the DNA", async () => {
    const keys = new Set();
    for (const mood of MOODS) keys.add((await recommend({ films: epics, mood: mood.id, era: "new" })).body.dnaKey);
    expect(keys.size).toBe(1);
  });

  it("accepts moods, eras and bare titles saved by older versions", async () => {
    const { status, body } = await recommend({ films: ["Epic"], mood: "tension", era: "Κλασικές" });
    expect(status).toBe(200);
    body.films.forEach((film) => expect(film.year).toBeLessThan(1980));
  });

  it("uses the chosen film's id and never searches by title", async () => {
    await recommend({ films: epics, mood: "laugh" });
    expect(calls.some((url) => url.pathname.endsWith("/search/movie"))).toBe(false);
  });

  it("does not repeat input or already shown films", async () => {
    const excludeIds = [];
    for (let i = 0; i < 10; i++) {
      const { body } = await recommend({ films: epics, mood: "laugh", excludeIds });
      for (const film of body.films) {
        expect(excludeIds).not.toContain(film.id);
        excludeIds.push(film.id);
      }
    }
  });

  it("says so when everything has been shown", async () => {
    const { status, body } = await recommend({ films: epics, mood: "laugh", excludeIds: catalogue.map((m) => m.id) });
    expect(status).toBe(404);
    expect(body.code).toBe("seen_everything");
  });

  it("makes few TMDB calls once the pool is ready", async () => {
    await recommend({ films: epics, mood: "laugh" });
    calls = [];
    await recommend({ films: epics, mood: "laugh" });
    expect(calls.length).toBeLessThanOrEqual(45); // 3 inputs + up to 36 shortlisted + 2 for each pick
  });

  it("answers errors in the visitor's language", async () => {
    expect((await recommend({ films: [] })).body.error).toMatch(/ταινίες/);
    expect((await recommend({ films: [], lang: "en" })).body.error).toMatch(/films/);
    tmdbDown = true;
    expect((await recommend({ films: epics, lang: "en" })).status).toBe(500);
  });
});

describe("rate limit", () => {
  it("stops one visitor who asks too often", async () => {
    const { rateLimit } = await import("@/lib/rateLimit");
    const results = [1, 2, 3, 4].map(() => rateLimit("ip", { limit: 3 }).success);
    expect(results).toEqual([true, true, true, false]);
  });
});
