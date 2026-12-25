import { describe, expect, it } from "vitest";
import { generateWhy } from "@/lib/hemingway";

const oldboy = { title: "Oldboy", titleEn: "Oldboy", year: 2003 };

describe("generateWhy", () => {
  it("uses the hand-written text for the right film", () => {
    expect(generateWhy(oldboy, "op", "tension", "en")).toContain("A hammer in a corridor");
  });

  it("does not describe a remake with the original's text", () => {
    const remake = { ...oldboy, year: 2013 };
    expect(generateWhy(remake, "op", "tension", "en")).not.toContain("A hammer in a corridor");
  });

  it("finds the text when the title is shown in Greek", () => {
    const film = { title: "Ψυχώ", titleEn: "Psycho", year: 1960 };
    expect(generateWhy(film, "op", "tension", "el")).toContain("Μια γυναίκα σταματά σε ένα μοτέλ");
  });

  it("never puts an English keyword in Greek text", () => {
    const reasons = [{ type: "keyword", keywords: ["dystopia"] }];
    expect(generateWhy(oldboy, "op", "tension", "el", reasons)).not.toContain("dystopia");
  });

  it("leaves an English overview out of Greek text", () => {
    const film = { title: "X", year: 2000, overview: "A long journey changes two men forever.", tagline: "One last ride." };
    const why = generateWhy(film, "ea", "calm", "el");
    expect(why).not.toMatch(/journey|ride/);
    expect(generateWhy(film, "ea", "calm", "en")).toContain("A long journey changes two men forever.");
  });
});
