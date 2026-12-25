import { getShownIds, saveResult } from "@/lib/storage";

// Asks for tonight's films and stores the answer. Returns the whole history.
export async function requestFilms({ films, mood, era = "all", lang }) {
  const response = await fetch("/api/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ films, mood, era, lang, excludeIds: getShownIds() }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || "");

  return saveResult({
    dnaKey: data.dnaKey,
    axes: data.axes,
    films: data.films,
    inputFilms: films,
    mood,
    era,
    timestamp: new Date().toISOString(),
  });
}
