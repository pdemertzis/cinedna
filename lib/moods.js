// What the visitor wants tonight. A mood decides which films are considered.
// `any`: the film has at least one of these TMDB genres; `none`: and none of
// these. `queries`: genre combinations (AND) that fill the list of candidates.
export const MOODS = [
  {
    id: "laugh", any: [35], none: [],
    queries: [[35], [35, 10749], [35, 12], [35, 80], [35, 14], [35, 878]],
    el: { label: "Να γελάσω", desc: "Και ας μην είναι σοβαρό" },
    en: { label: "To laugh", desc: "It doesn't have to be serious" },
  },
  {
    id: "moved", any: [18, 10749], none: [27, 28, 53],
    queries: [[18, 10749], [18, 10751], [18, 14], [18, 36], [18, 10752], [18, 878]],
    el: { label: "Να συγκινηθώ", desc: "Έχω χαρτομάντιλα" },
    en: { label: "To be moved", desc: "I have tissues" },
  },
  {
    id: "tense", any: [27, 53], none: [35, 10751],
    queries: [[53, 80], [27], [53, 9648], [53, 878], [53, 28], [53, 18]],
    el: { label: "Να αγχωθώ", desc: "Με φώτα ανοιχτά, αν χρειαστεί" },
    en: { label: "To be on edge", desc: "Lights on, if needed" },
  },
  {
    id: "travel", any: [12, 14, 878, 37], none: [27],
    queries: [[12, 18], [12, 28], [12, 14], [12, 35], [878, 18], [37]],
    el: { label: "Να ταξιδέψω", desc: "Οπουδήποτε εκτός από εδώ" },
    en: { label: "To travel", desc: "Anywhere but here" },
  },
  {
    id: "think", any: [18, 99, 36, 9648], none: [28, 35, 10751],
    queries: [[18, 9648], [18, 878], [18, 36], [18, 80], [18, 53], [18, 10752]],
    el: { label: "Να σκεφτώ", desc: "Και να το συζητάω ως τις τρεις" },
    en: { label: "To think", desc: "And argue about it until three" },
  },
];

// Results saved before December 2026 carry one of the six earlier moods.
const OLD_IDS = {
  calm: "moved", challenge: "think", escape: "travel", thought: "think", beauty: "travel", tension: "tense",
};

export function findMood(value) {
  const id = OLD_IDS[value] ?? value;
  return MOODS.find((mood) => mood.id === id) ?? MOODS[0];
}

export function suitsMood(film, mood) {
  const has = (id) => film.genreIds.includes(id);
  return mood.any.some(has) && !mood.none.some(has);
}
