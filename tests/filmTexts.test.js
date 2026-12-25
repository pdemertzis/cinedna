import { describe, expect, it } from "vitest";
import { handwrittenText, reasonFor, shortSynopsis } from "@/lib/filmTexts";
import { MOODS } from "@/lib/moods";

const oldboy = { id: 1, title: "Oldboy", titleEn: "Oldboy", year: 2003 };

describe("handwrittenText", () => {
  it("belongs to the right film, not to its remake", () => {
    expect(handwrittenText(oldboy, "en")).toContain("A hammer in a corridor");
    expect(handwrittenText({ ...oldboy, year: 2013 }, "en")).toBeNull();
  });

  it("is found when the title is shown in Greek", () => {
    expect(handwrittenText({ id: 1, title: "Ψυχώ", titleEn: "Psycho", year: 1960 }, "el")).toContain("μοτέλ");
  });
});

describe("shortSynopsis", () => {
  it("keeps whole sentences", () => {
    expect(shortSynopsis("Ο Τζ. Ρ. Σμιθ φεύγει. Δεν γυρίζει ποτέ.")).toBe("Ο Τζ. Ρ. Σμιθ φεύγει. Δεν γυρίζει ποτέ.");
    expect(shortSynopsis(`First one. ${"Very long second sentence ".repeat(10)}.`)).toBe("First one.");
  });
});

describe("reasonFor", () => {
  const signals = { directors: new Map([["Lynch", "Eraserhead"]]), similar: new Map([[7, { sources: ["Alien"] }]]) };
  const options = { kind: "safe", dnaKey: "summer", screeningKey: "summer", mood: MOODS[0], lang: "el" };

  it("names the real connection, strongest first", () => {
    expect(reasonFor({ id: 7, director: "Lynch" }, signals, options)).toContain("Eraserhead");
    expect(reasonFor({ id: 7 }, signals, options)).toContain("Alien");
    expect(reasonFor({ id: 8 }, signals, options)).toContain("Θερινό Σινεμά");
  });

  it("does not claim a film fits the visitor's screening when it belongs to another", () => {
    const other = { ...options, screeningKey: "midnight" };
    expect(reasonFor({ id: 8 }, signals, other)).toBe(MOODS[0].el.reason);
    expect(reasonFor({ id: 8 }, signals, { ...other, kind: "surprise" })).toContain("Μεταμεσονύκτια");
  });
});
