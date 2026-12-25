// Browser-side history of recommendations. One key only: "cinedna:history" is
// a duplicate written by older versions, read once as a fallback and removed.
const HISTORY_KEY = "cinedna_history";
const LEGACY_HISTORY_KEY = "cinedna:history";
const SHOWN_IDS_KEY = "cinedna:shownFilmIds";

const MAX_HISTORY = 50;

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
  if (!Array.isArray(history)) return [];
  // Until December 2026 a result held one `film` with a `why` text.
  return history
    .map((item) => (Array.isArray(item?.films) ? item : { ...item, films: item?.film ? [item.film] : [] }))
    .filter((item) => item.films.length > 0);
}

export function getShownIds() {
  const ids = readJson(SHOWN_IDS_KEY);
  return Array.isArray(ids) ? ids : [];
}

// Records a new result and returns the updated history.
export function saveResult(result) {
  const shown = [...new Set([...result.films.map((film) => film.id), ...getShownIds()])];
  localStorage.setItem(SHOWN_IDS_KEY, JSON.stringify(shown));

  const history = [result, ...getHistory()].slice(0, MAX_HISTORY);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  localStorage.removeItem(LEGACY_HISTORY_KEY);
  return history;
}
