// The visitor's "DNA" is one of eight screenings, read from three things that
// can actually be measured in the films they pick:
//   light (+) / dark (-), imaginary (+) / real (-), big (+) / close (-)
export const AXES = [
  { id: "light", el: ["Σκοτάδι", "Φως"], en: ["Dark", "Light"] },
  { id: "imaginary", el: ["Πραγματικό", "Φανταστικό"], en: ["Real", "Imaginary"] },
  { id: "big", el: ["Κοντινό", "Μεγάλο"], en: ["Close", "Big"] },
];

export const DNA_TYPES = {
  summer: {
    side: [1, -1, -1],
    el: { name: "Θερινό Σινεμά", desc: "Θες ανθρώπους, κουβέντα και λίγο έρωτα. Ο κόσμος είναι αρκετά σκοτεινός, δεν χρειάζεται να πληρώνεις και εισιτήριο για να το δεις." },
    en: { name: "Open-Air Cinema", desc: "You want people, conversation and a little romance. The world is dark enough without buying a ticket to it." },
  },
  saturday: {
    side: [1, -1, 1],
    el: { name: "Σαββατόβραδο", desc: "Κάποιος έχει ένα σχέδιο, κάτι πάει στραβά κι εσύ περνάς τέλεια. Δεν ντρέπεσαι να διασκεδάζεις και καλά κάνεις." },
    en: { name: "Saturday Night", desc: "Someone has a plan, something goes wrong and you have a great time. You're not ashamed of having fun. Good." },
  },
  sunday: {
    side: [1, 1, -1],
    el: { name: "Κυριακή Απόγευμα", desc: "Ξέρεις ότι οι παιδικές ταινίες δεν είναι για παιδιά. Κάποιο καρτούν σε έχει κάνει να κλάψεις και θα το ξαναέβλεπες αύριο." },
    en: { name: "Sunday Matinee", desc: "You know children's films aren't for children. A cartoon has made you cry and you'd watch it again tomorrow." },
  },
  front: {
    side: [1, 1, 1],
    el: { name: "Πρώτη Σειρά", desc: "Θες άλλους κόσμους, μεγάλους και με ορχήστρα. Αν δεν κινδυνεύει τουλάχιστον ένα βασίλειο, βαριέσαι." },
    en: { name: "Front Row", desc: "You want other worlds, big ones, with an orchestra. If at least one kingdom isn't in danger, you're bored." },
  },
  last: {
    side: [-1, -1, -1],
    el: { name: "Τελευταία Παράσταση", desc: "Σε ενδιαφέρουν οι άνθρωποι όταν δεν τους βλέπει κανείς. Βγαίνεις από την αίθουσα, δεν μιλάς για δέκα λεπτά και αυτό το λες καλή βραδιά." },
    en: { name: "Last Screening", desc: "You care about people when nobody is watching them. You leave the cinema, say nothing for ten minutes and call it a good night." },
  },
  interval: {
    side: [-1, -1, 1],
    el: { name: "Με Διάλειμμα", desc: "Εξουσία, πόλεμος, λεφτά, προδοσία. Αν κρατάει τρεις ώρες, τόσο το καλύτερο, αρκεί στο τέλος κάποιος να πληρώσει." },
    en: { name: "With Intermission", desc: "Power, war, money, betrayal. If it runs three hours, all the better, as long as someone pays in the end." },
  },
  midnight: {
    side: [-1, 1, -1],
    el: { name: "Μεταμεσονύκτια Προβολή", desc: "Κάτι δεν πάει καλά και θες να μάθεις τι, κατά προτίμηση μετά τις δώδεκα. Το τέλος δεν είναι απαραίτητο να το καταλάβεις." },
    en: { name: "Midnight Screening", desc: "Something is off and you want to know what, preferably after twelve. Understanding the ending is optional." },
  },
  dark: {
    side: [-1, 1, 1],
    el: { name: "Σβηστά Φώτα", desc: "Το μέλλον είναι χάλια και θες να το δεις στη μεγαλύτερη οθόνη που υπάρχει. Στο μεταξύ, κάτι κινείται στον αεραγωγό." },
    en: { name: "Lights Out", desc: "The future is a mess and you want to see it on the biggest screen there is. Meanwhile, something is moving in the vent." },
  },
};

// The twelve characters used until December 2026. Shared links and saved
// results still carry them, so their names must keep showing.
const OLD_NAMES = {
  d: ["Ονειρικός Εξερευνητής", "Dreamy Explorer"],
  st: ["Υπαρξιστής Στοχαστής", "Existential Thinker"],
  h: ["Ανθρωπιστής Ρεαλιστής", "Humanist Realist"],
  of: ["Οπτικός Φορμαλιστής", "Visual Formalist"],
  r: ["Σκοτεινός Ρομαντικός", "Dark Romantic"],
  c: ["Κοινωνικός Κριτής", "Social Critic"],
  ea: ["Επικός Αφηγητής", "Epic Storyteller"],
  op: ["Ονειρικός Ψυχαναλυτής", "Psychoanalytic Dreamer"],
  n: ["Ποιητής Φύσης & Χώρου", "Poet of Nature & Space"],
  pp: ["Παιχνιδιάρικο Πνεύμα", "Playful Spirit"],
  a: ["Ψυχή του Animation", "Animation Soul"],
  ve: ["Βιρτουόζος του Είδους", "Genre Virtuoso"],
};

export function isKnownDNA(key) {
  return typeof key === "string" && (Object.hasOwn(DNA_TYPES, key) || Object.hasOwn(OLD_NAMES, key));
}

export function getDNAStrings(key, lang = "el") {
  if (Object.hasOwn(DNA_TYPES, key)) return DNA_TYPES[key][lang === "en" ? "en" : "el"];
  if (Object.hasOwn(OLD_NAMES, key)) return { name: OLD_NAMES[key][lang === "en" ? 1 : 0], desc: "" };
  return { name: "", desc: "" };
}

// How far each TMDB genre leans on [light, imaginary, big]. Fitted on 126
// well-known films sorted by hand into the eight screenings; on films left out
// of the fit, each axis was right for 85-95% of them.
const GENRE_LEAN = {
  28: [0.35, -0.25, 0.7], // Action
  12: [0.6, 0.3, 0.2], // Adventure
  16: [0.2, 0.45, 0], // Animation
  35: [0.95, -0.2, -0.2], // Comedy
  80: [0.25, -0.8, 0.6], // Crime
  99: [0, -0.8, -0.3], // Documentary (not in the sample, set by hand)
  18: [-0.5, -0.5, -0.6], // Drama
  10751: [0.3, 0.45, -0.55], // Family
  14: [0.2, 1.05, -0.1], // Fantasy
  36: [-0.3, -0.35, 0.25], // History
  27: [-0.4, 0.75, -0.25], // Horror
  10402: [0, -0.1, -0.15], // Music
  9648: [-0.4, 0.25, -0.15], // Mystery
  10749: [0.55, -0.2, -0.6], // Romance
  878: [-0.6, 1.3, 0.6], // Science fiction
  53: [-0.65, 0.2, -0.55], // Thriller
  10752: [-0.45, -0.25, 0.3], // War
  37: [0, -0.2, 0.45], // Western
};
const clamp = (value) => Math.max(-1, Math.min(1, value));

// Where one film sits on the axes, each from -1 to 1. Budget and running time
// sharpen the reading when we have them; TMDB lists come without.
export function filmAxes({ genreIds = [], budget = 0, runtime = 0 }) {
  const axes = [0, 0, -0.15];
  for (const id of new Set(genreIds)) GENRE_LEAN[id]?.forEach((lean, i) => (axes[i] += lean));
  if (budget > 0) {
    const scale = Math.log10(Math.max(budget, 1e6)) - 7; // 0 at 10 million
    axes[0] += 0.15 * scale;
    axes[1] += 0.1 * scale;
    axes[2] += 0.2 * scale;
  }
  if (runtime > 0) {
    const longer = (runtime - 110) / 40;
    axes[0] -= 0.3 * longer;
    axes[1] -= 0.15 * longer;
    axes[2] += 0.4 * longer;
  }
  return axes.map(clamp);
}

export function screeningOf(axes) {
  return Object.keys(DNA_TYPES).find((key) =>
    DNA_TYPES[key].side.every((side, i) => (axes[i] >= 0 ? 1 : -1) === side),
  );
}

// The DNA depends on the films alone. Tonight's mood picks the film, it does
// not change who you are.
export function computeDNA(films) {
  const each = films.map(filmAxes);
  const axes = [0, 1, 2].map((i) => each.reduce((sum, film) => sum + film[i], 0) / each.length);
  return { key: screeningOf(axes), axes: axes.map((value) => Math.round(value * 100) / 100) };
}
