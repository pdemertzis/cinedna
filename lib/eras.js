// Eras offered as a filter under a recommendation. They do not overlap.
export const ERAS = [
  { id: "all", el: "Όλες", en: "Any era" },
  { id: "classic", to: 1979, el: "Πριν το 1980", en: "Before 1980" },
  { id: "modern", from: 1980, to: 1999, el: "1980–1999", en: "1980–1999" },
  { id: "new", from: 2000, el: "2000 και μετά", en: "2000 onwards" },
];

// Results saved by older versions carry the label instead of the id.
const OLD_LABELS = {
  "Κλασικές": "classic", Classic: "classic",
  "Σύγχρονες": "modern", Modern: "modern",
  "Νέες": "new", New: "new",
};

export function findEra(value) {
  const id = OLD_LABELS[value] ?? value;
  return ERAS.find((era) => era.id === id) ?? ERAS[0];
}
