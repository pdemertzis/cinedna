import { describe, expect, it } from "vitest";
import { DNA_TYPES, computeDNA, getDNAStrings, isKnownDNA } from "@/lib/dna";

// Genres, running time and budget as TMDB lists them.
const film = (genreIds, runtime = 0, budget = 0) => ({ genreIds, runtime, budget });
const SETS = {
  summer: [film([18, 10749], 101, 2.5e6), film([35, 10749], 122, 1e7), film([10749, 35, 18], 124, 4.2e7)],
  saturday: [film([53, 80], 117, 8.5e7), film([28, 35, 80], 98, 3.3e7), film([35, 28, 80], 116, 5e7)],
  sunday: [film([14, 16, 10751], 86, 3.7e6), film([12, 35, 10751], 103, 4e7), film([16, 35, 10751, 14], 111, 1.5e8)],
  front: [film([12, 14, 28], 179, 9.3e7), film([12, 28, 878], 121, 1.1e7), film([878, 28, 12], 143, 2.2e8)],
  last: [film([80, 18], 114, 1.9e6), film([18], 138, 9e6), film([18], 89, 1e5)],
  interval: [film([18, 80], 175, 6e6), film([18, 36, 10752], 195, 2.2e7), film([37], 166, 5e6)],
  midnight: [film([27, 53], 144, 1.9e7), film([27, 9648, 53], 128, 1e7), film([27, 9648, 53], 104, 4.5e6)],
  dark: [film([27, 878], 117, 1.1e7), film([878, 12], 155, 1.65e8), film([28, 878], 136, 6.3e7)],
};

describe("computeDNA", () => {
  it("recognises each screening from films that belong to it", () => {
    for (const [key, films] of Object.entries(SETS)) expect(computeDNA(films).key, key).toBe(key);
    expect(Object.keys(SETS)).toEqual(Object.keys(DNA_TYPES));
  });

  it("does not depend on the order of the films", () => {
    const films = [SETS.last[0], SETS.front[0], SETS.summer[1]];
    expect(computeDNA(films)).toEqual(computeDNA([...films].reverse()));
  });

  it("works without budget, running time or genres", () => {
    expect(computeDNA([film([27, 53])]).key).toBe("midnight");
    expect(DNA_TYPES).toHaveProperty(computeDNA([film([])]).key);
  });

  it("covers every combination of the three axes once", () => {
    expect(new Set(Object.values(DNA_TYPES).map(({ side }) => side.join())).size).toBe(8);
  });
});

describe("names", () => {
  it("still shows the characters used before December 2026", () => {
    expect(getDNAStrings("op", "el").name).toBe("Ονειρικός Ψυχαναλυτής");
    expect(getDNAStrings("op", "en").name).toBe("Psychoanalytic Dreamer");
    expect(isKnownDNA("op")).toBe(true);
    expect(isKnownDNA("constructor")).toBe(false);
  });
});
