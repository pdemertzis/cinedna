import { describe, expect, it } from "vitest";
import { DNA_TYPES, computeDNA } from "@/lib/dna";

// TMDB genre ids
const [ADVENTURE, ANIMATION, DRAMA, FAMILY, FANTASY, HISTORY, HORROR, THRILLER, WAR, WESTERN] =
  [12, 16, 18, 10751, 14, 36, 27, 53, 10752, 37];
const MOODS = ["calm", "challenge", "escape", "thought", "beauty", "tension"];

describe("computeDNA", () => {
  it("lets coherent films decide, whatever the mood", () => {
    const epics = [[ADVENTURE, DRAMA, HISTORY, WAR], [ADVENTURE, DRAMA, WESTERN], [WESTERN]];
    const animated = [[ANIMATION, FAMILY, FANTASY], [ANIMATION, FANTASY, ADVENTURE], [ANIMATION, DRAMA]];
    const horror = [[HORROR, THRILLER], [HORROR, 9648], [HORROR, DRAMA]];
    for (const mood of MOODS) {
      expect(computeDNA(epics, mood, "All").primary.key).toBe("ea");
      expect(computeDNA(animated, mood, "All").primary.key).toBe("a");
      expect(computeDNA(horror, mood, "All").primary.key).toBe("op");
    }
  });

  it("does not depend on the order of the films", () => {
    const films = [[DRAMA], [HORROR, THRILLER], [ADVENTURE, WESTERN]];
    expect(computeDNA(films)).toEqual(computeDNA([...films].reverse()));
  });

  it("can reach every archetype through its own genres", () => {
    for (const dna of Object.values(DNA_TYPES)) {
      const result = computeDNA([dna.tmdb_genres, dna.tmdb_genres, dna.tmdb_genres]);
      expect(result.primary.key).toBe(dna.key);
      expect(result.confidence).toBe(100);
    }
  });

  it("reports a confidence that reflects the films", () => {
    const close = computeDNA([[HORROR, THRILLER]]).confidence;
    const mixed = computeDNA([[HORROR, THRILLER], [ANIMATION], [WESTERN]]).confidence;
    expect(close).toBeGreaterThan(mixed);
  });

  it("falls back to mood and era when films have no genres", () => {
    expect(computeDNA([[]], "tension", "Classic").primary.key).toBe("ve");
  });
});

describe("pool_queries", () => {
  it("only ask for one or two genres at once, all from the archetype", () => {
    for (const dna of Object.values(DNA_TYPES)) {
      expect(dna.pool_queries.length).toBeGreaterThan(0);
      for (const query of dna.pool_queries) {
        expect(query.length).toBeLessThanOrEqual(2);
        query.forEach((id) => expect(dna.tmdb_genres).toContain(id));
      }
    }
  });
});
