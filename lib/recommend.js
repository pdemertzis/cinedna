import { getShownIds, saveResult } from "@/lib/storage";

// Asks for a film and stores the answer. `previous` is the result on screen
// when asking for another film: its archetype stays, only the film changes.
export async function requestFilm({ films, mood, era = "all", lang, previous = null }) {
  const response = await fetch("/api/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      films,
      mood,
      era,
      lang,
      excludeIds: getShownIds(),
      lockedDnaKey: previous?.dnaKey,
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || "");

  const result = {
    ...data,
    ...(previous && {
      dnaSecondary: previous.dnaSecondary,
      dnaConfidence: previous.dnaConfidence,
    }),
    inputFilms: films,
    mood,
    era,
    createdAt: new Date().toISOString(),
  };
  return { result, history: saveResult(result) };
}
