// Browser-side history of recommendations. One key only: "cinedna:history" is
// a duplicate written by older versions, read once as a fallback and removed.
const HISTORY_KEY = "cinedna_history";
const LEGACY_HISTORY_KEY = "cinedna:history";
const LAST_RESULT_KEY = "cinedna:lastResult";
const SHOWN_IDS_KEY = "cinedna:shownFilmIds";

export const MAX_HISTORY = 50;

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function getHistory() {
  if (typeof window === "undefined") return [];
  const history = readJson(HISTORY_KEY) ?? readJson(LEGACY_HISTORY_KEY);
  return Array.isArray(history) ? history : [];
}

export function getLastResult() {
  return readJson(LAST_RESULT_KEY);
}

export function getShownIds() {
  const ids = readJson(SHOWN_IDS_KEY);
  return Array.isArray(ids) ? ids : [];
}

// Records a new recommendation and returns the updated history.
export function saveResult(result) {
  localStorage.setItem(LAST_RESULT_KEY, JSON.stringify(result));

  if (result?.film?.id) {
    const shown = [...new Set([result.film.id, ...getShownIds()])];
    localStorage.setItem(SHOWN_IDS_KEY, JSON.stringify(shown));
  }

  const entry = {
    film: result.film,
    dnaKey: result.dnaKey,
    dnaName: result.dnaName,
    dnaDesc: result.dnaDesc,
    dnaSecondary: result.dnaSecondary ?? null,
    dnaConfidence: result.dnaConfidence ?? null,
    mood: result.mood,
    era: result.era,
    why: result.film?.why || "",
    inputFilms: result.inputFilms,
    timestamp: result.createdAt,
  };
  const history = [entry, ...getHistory()].slice(0, MAX_HISTORY);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  localStorage.removeItem(LEGACY_HISTORY_KEY);
  return history;
}

export function clearResults() {
  [HISTORY_KEY, LEGACY_HISTORY_KEY, LAST_RESULT_KEY, SHOWN_IDS_KEY].forEach((key) =>
    localStorage.removeItem(key),
  );
}
