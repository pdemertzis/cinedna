// What the visitor wants tonight. A mood decides which films are considered.
// `any`: the film has at least one of these TMDB genres; `none`: and none of
// these. `queries`: genre combinations (AND) that fill the list of candidates.
export const MOODS = [
  {
    id: "laugh", any: [35], none: [],
    queries: [[35], [35, 10749], [35, 12], [35, 80], [35, 14], [35, 878]],
    el: { label: "Να γελάσω", desc: "Και ας μην είναι σοβαρό", reason: "Για όταν θες απλώς να γελάσεις." },
    en: { label: "To laugh", desc: "It doesn't have to be serious", reason: "For when you just want to laugh." },
  },
  {
    id: "moved", any: [18, 10749], none: [27, 28, 53],
    queries: [[18, 10749], [18, 10751], [18, 14], [18, 36], [18, 10752], [18, 878]],
    el: { label: "Να συγκινηθώ", desc: "Έχω χαρτομάντιλα", reason: "Για όταν θες να συγκινηθείς." },
    en: { label: "To be moved", desc: "I have tissues", reason: "For when you want to be moved." },
  },
  {
    id: "tense", any: [27, 53], none: [35, 10751],
    queries: [[53, 80], [27], [53, 9648], [53, 878], [53, 28], [53, 18]],
    el: { label: "Να αγχωθώ", desc: "Με φώτα ανοιχτά, αν χρειαστεί", reason: "Για όταν θες να αγχωθείς." },
    en: { label: "To be on edge", desc: "Lights on, if needed", reason: "For when you want to be on edge." },
  },
  {
    id: "travel", any: [12, 14, 878, 37], none: [27],
    queries: [[12, 18], [12, 28], [12, 14], [12, 35], [878, 18], [37]],
    el: { label: "Να ταξιδέψω", desc: "Οπουδήποτε εκτός από εδώ", reason: "Για όταν θες να φύγεις από εδώ." },
    en: { label: "To travel", desc: "Anywhere but here", reason: "For when you want to get away." },
  },
  {
    id: "think", any: [18, 99, 36, 9648], none: [28, 35, 10751],
    queries: [[18, 9648], [18, 878], [18, 36], [18, 80], [18, 53], [18, 10752]],
    el: { label: "Να σκεφτώ", desc: "Και να το συζητάω ως τις τρεις", reason: "Για όταν θες κάτι να σκεφτείς." },
    en: { label: "To think", desc: "And argue about it until three", reason: "For when you want something to think about." },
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
