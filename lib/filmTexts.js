import filmDescriptions from "@/lib/film-descriptions.json";

// Hand-written lines for well-known films, by English title and year.
const CURATED = {
  "stalker": {
    year: 1979,
    el: "Μια Ζώνη που δεν ανταμείβει τους αδύναμους. Ο δρόμος εκεί είναι η ερώτηση — όχι η απάντηση.",
    en: "Rails in wet grass and three faces moving without certainty. The Zone gives nothing — and that is the point.",
  },
  "parasite": {
    year: 2019,
    el: "Ένα υπόγειο που κρύβει αυτό που η επιφάνεια αρνείται να δει. Η ανισότητα εδώ δεν εξηγείται — δείχνεται.",
    en: "A family holds its breath in the dark beneath another family's floor. Class is not explained here — it is shown.",
  },
  "2001 a space odyssey": {
    year: 1968,
    el: "Ένας πίθηκος σηκώνει ένα κόκαλο. Εκατομμύρια χρόνια αργότερα, κάποιος κλείνει μια πόρτα στο διάστημα.",
    en: "A bone rises in a primate hand, then a door seals in deep space. The same question across four million years.",
  },
  "in the mood for love": {
    year: 2000,
    el: "Δύο άνθρωποι σε έναν στενό διάδρομο. Όλα συμβαίνουν σε όσα δεν λένε.",
    en: "A narrow hallway, slow steps, rain on neon. Everything happens in what is not said.",
  },
  "bicycle thieves": {
    year: 1948,
    el: "Ένας πατέρας και ένας γιος περπατούν στη Ρώμη ψάχνοντας ένα ποδήλατο. Βρίσκουν κάτι πιο βαρύ.",
    en: "A father and son cross Rome looking for one stolen bicycle. What they find weighs more than metal.",
  },
  "wild strawberries": {
    year: 1957,
    el: "Ένας γέρος ταξιδεύει και θυμάται. Τα όνειρα λένε αυτό που η μνήμη δεν τολμά.",
    en: "An old man travels and remembers. Dreams speak where memory refuses.",
  },
  "taxi driver": {
    year: 1976,
    el: "Νυχτερινό παρμπρίζ και δρόμοι που στάζουν κούραση. Ένας άντρας παρακολουθεί μια πόλη που δεν τον βλέπει.",
    en: "A night windshield and streets that drip with exhaustion. A man watches a city that does not watch back.",
  },
  "there will be blood": {
    year: 2007,
    el: "Λάσπη, πετρέλαιο, ένα πρόσωπο που δεν χαρίζεται. Η φιλοδοξία εδώ δεν κρύβεται πίσω από τίποτα.",
    en: "Mud, oil, a face that gives nothing away. Ambition here hides behind nothing.",
  },
  "mulholland drive": {
    year: 2001,
    el: "Μια γυναίκα δεν θυμάται ποια είναι. Η άλλη ξέρει πολύ καλά. Το Χόλιγουντ είναι το όνειρο που τρώει τους ονειρευτές.",
    en: "A blue box, an empty theater, a voice without a body. Hollywood is the dream that devours the dreamer.",
  },
  "blade runner": {
    year: 1982,
    el: "Βροχή σε νέον και μάτια που ρωτούν τι σημαίνει ζωή. Κανείς στο δωμάτιο δεν ξέρει την απάντηση.",
    en: "Rain on neon and eyes asking what life means. No one in the room knows the answer.",
  },
  "blade runner 2049": {
    year: 2017,
    el: "Πορτοκαλί σκόνη και ένα μοναχικό βήμα σε άδειο τοπίο. Η μοναξιά εδώ έχει αρχιτεκτονική.",
    en: "Orange dust and one solitary step across an empty landscape. Loneliness here has architecture.",
  },
  "the godfather": {
    year: 1972,
    el: "Ένα χέρι που φιλάς και μια πόρτα που κλείνει αργά. Κάθε επιλογή σε αυτή την ταινία γράφει μοίρα.",
    en: "A hand you kiss and a door closing slowly. Every choice in this film writes fate.",
  },
  "apocalypse now": {
    year: 1979,
    el: "Έλικες πάνω από νερό και φωτιά στον ορίζοντα. Το σκοτάδι εδώ είναι μέσα στα πρόσωπα.",
    en: "Helicopter blades over water and fire on the horizon. The darkness here is in the faces.",
  },
  "the tree of life": {
    year: 2011,
    el: "Χέρια στο φως και παιδικά βήματα σε αυλή με αέρα. Η ταινία ρωτά πώς φτάσαμε εδώ — και δεν αναμένει απάντηση.",
    en: "Hands in light and childhood steps in a windy yard. The film asks how we got here — and expects no answer.",
  },
  "the seventh seal": {
    year: 1957,
    el: "Ένας ιππότης παίζει σκάκι με τον Θάνατο σε μια παραλία. Κερδίζει χρόνο — όχι απάντηση.",
    en: "A chessboard on the shore and a black cloak across the table. He wins time — not an answer.",
  },
  "persona": {
    year: 1966,
    el: "Μια ηθοποιός σταματά να μιλά. Μια νοσοκόμα αρχίζει να χάνει τον εαυτό της. Τα πρόσωπά τους στο τέλος είναι ένα.",
    en: "An actress stops speaking. A nurse begins to lose herself. By the end their faces are one.",
  },
  "mirror": {
    year: 1975,
    el: "Νερό στο τραπέζι και αέρας που περνά μέσα από κουρτίνες. Η μνήμη εδώ δεν έχει χρονολογική σειρά.",
    en: "Water on a table and wind moving through curtains. Memory here has no chronological order.",
  },
  "nostalghia": {
    year: 1983,
    el: "Ένας άντρας κουβαλάει ένα κερί αναμμένο σε μια άδεια πισίνα. Αν σβήσει, αρχίζει από την αρχή.",
    en: "A lit candle must cross an empty pool without going out. He starts over each time.",
  },
  "andrei rublev": {
    year: 1966,
    el: "Λάσπη, καμπάνα, χέρια που δουλεύουν μέσα στην πίστη και τον φόβο. Η τέχνη εδώ γεννιέται από τη σύγκρουση.",
    en: "Mud, a bell, hands working through faith and fear. Art here is born from conflict.",
  },
  "moonlight": {
    year: 2016,
    el: "Μπλε νύχτα στην ακτή και ένα χέρι στον ώμο. Ένα αγόρι μαθαίνει ποιος είναι σε τρεις εποχές.",
    en: "Blue night by the shore and a hand on a shoulder. A boy learns who he is across three stages.",
  },
  "portrait of a lady on fire": {
    year: 2019,
    el: "Φλόγα σε φόρεμα και βλέμματα που δεν αποστρέφονται. Η αγάπη εδώ υπάρχει ακριβώς επειδή έχει χρόνο.",
    en: "Flame on a dress and eyes that never turn away. Love here exists precisely because it has a deadline.",
  },
  "spirited away": {
    year: 2001,
    el: "Μια σήραγγα, νερό ως τον ορίζοντα, τρένο στη σιωπή. Ένα κορίτσι μεγαλώνει σε κόσμο χωρίς χάρτη.",
    en: "A tunnel, water to the horizon, a train in silence. A girl grows up in a world with no map.",
  },
  "my neighbor totoro": {
    year: 1988,
    el: "Στάση λεωφορείου στη βροχή και μια ομπρέλα που μοιράζεται. Η παιδική ηλικία εδώ αξίζει να θυμάσαι.",
    en: "A bus stop in the rain and an umbrella shared in silence. Childhood here is something worth remembering.",
  },
  "tokyo story": {
    year: 1953,
    el: "Γονείς πηγαίνουν να δουν τα παιδιά τους. Τα παιδιά είναι απασχολημένα. Δεν χρειάζεται τίποτα άλλο.",
    en: "Parents travel to see their children. The children are busy. Nothing more needs to be said.",
  },
  "battleship potemkin": {
    year: 1925,
    el: "Μια σκάλα. Ένα καρότσι. Πέντε λεπτά που άλλαξαν τον τρόπο που βλέπουμε εικόνες.",
    en: "A staircase. A carriage. Five minutes that changed how images hit the body.",
  },
  "wings of desire": {
    year: 1987,
    el: "Άγγελοι ακούνε τις σκέψεις στο Βερολίνο. Ένας θέλει να νιώσει τον καφέ — και αυτό φτάνει.",
    en: "Angels hear thoughts over Berlin. One wants to taste coffee — and that is enough.",
  },
  "rashomon": {
    year: 1950,
    el: "Η πύλη στη βροχή και τέσσερις ιστορίες για το ίδιο τραύμα. Η αλήθεια εξαρτάται από το ποιος μιλά.",
    en: "The gate in the rain and four stories around one wound. Truth depends on who is speaking.",
  },
  "seven samurai": {
    year: 1954,
    el: "Χώμα, ιδρώτας και χωρικοί που μαθαίνουν να στέκονται. Η αξιοπρέπεια εδώ δεν διαπραγματεύεται.",
    en: "Soil, sweat, and villagers learning to stand. Dignity here is never negotiated.",
  },
  "oldboy": {
    year: 2003,
    el: "Σφυρί σε διάδρομο και μια πόρτα που ανοίγει αργά στο παρελθόν. Η αποκάλυψη εδώ δεν θεραπεύει.",
    en: "A hammer in a corridor and a door opening slowly to the past. The revelation does not heal.",
  },
  "burning": {
    year: 2018,
    el: "Θερμοκήπια στο λυκόφως και ένα χαμόγελο που δεν εξηγείται. Το μυστήριο δεν λύνεται — αυξάνεται.",
    en: "Greenhouses at dusk and a smile that refuses explanation. The mystery does not resolve — it grows.",
  },
  "ikiru": {
    year: 1952,
    el: "Ένας άντρας μαθαίνει ότι πεθαίνει και αποφασίζει επιτέλους να ζήσει. Αργά — αλλά ακόμα.",
    en: "A man learns he is dying and decides finally to live. Late — but still.",
  },
  "citizen kane": {
    year: 1941,
    el: "Μια λέξη πριν τον θάνατο. Μια ζωή που δεν εξηγείται πλήρως. Ο Γουέλς άλλαξε τα πάντα στα 25.",
    en: "One word before death. A life that no one fully explains. Welles changed everything at twenty-five.",
  },
  "vertigo": {
    year: 1958,
    el: "Ένας άντρας ερωτεύεται μια γυναίκα — και μετά την εικόνα της. Ο Χίτσκοκ ξέρει ότι δεν είναι το ίδιο.",
    en: "A man falls in love with a woman — and then with her image. Hitchcock knows these are not the same.",
  },
  "psycho": {
    year: 1960,
    el: "Μια γυναίκα σταματά σε ένα μοτέλ. Ο Χίτσκοκ σου κλέβει την ηρωίδα στο πρώτο μισό.",
    en: "A woman stops at a motel. Hitchcock steals your protagonist at the halfway point.",
  },
  "8½": {
    year: 1963,
    el: "Σκηνοθέτης δεν μπορεί να φτιάξει ταινία. Ο Φελίνι κάνει αυτό ακριβώς — και είναι αριστούργημα.",
    en: "A director cannot make his film. Fellini does exactly that — and it becomes a masterpiece.",
  },
  "barry lyndon": {
    year: 1975,
    el: "Σκηνές φωτισμένες μόνο με κεριά. Ο Κιούμπρικ κάνει τον 18ο αιώνα να φαίνεται πραγματικός.",
    en: "Whole scenes lit by nothing but candles. Kubrick makes the 18th century feel like it is actually happening.",
  },
  "the shining": {
    year: 1980,
    el: "Ένα ξενοδοχείο που θυμάται. Ο Κιούμπρικ κάνει τον τρόμο να μοιάζει με αρχιτεκτονική.",
    en: "A hotel that remembers. Kubrick makes horror feel like architecture.",
  },
  "a separation": {
    year: 2011,
    el: "Ένα ζευγάρι χωρίζει. Ένα ατύχημα. Και η αλήθεια είναι πολύ πιο περίπλοκη απ' ό,τι βλέπουμε.",
    en: "A couple separates. An accident. And the truth is far more complicated than what we see.",
  },
  "amour": {
    year: 2012,
    el: "Ένα ηλικιωμένο ζευγάρι κλεισμένο σε διαμέρισμα. Η αγάπη εδώ δεν εξιδανικεύεται — επιμένει.",
    en: "An elderly couple closed in an apartment. Love here is not idealized — it persists.",
  },
  "roma": {
    year: 2018,
    el: "Μια οικιακή βοηθός στην Πόλη του Μεξικό. Ο Κουαρόν μετατρέπει μνήμη σε εικόνα.",
    en: "A domestic worker in Mexico City. Cuarón turns memory into image.",
  },
};

function normalizeTitle(title = "") {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Our own line about a film, or null. Greek ones are also listed by TMDB id. */
export function handwrittenText(film, lang) {
  const byId = lang === "el" ? filmDescriptions[String(film.id)] : null;
  if (byId) return byId;
  // Title alone would describe the wrong "Oldboy". ±1 year covers festival
  // versus release dates.
  const entry = CURATED[normalizeTitle(film.titleEn || film.title)];
  return entry && Math.abs(entry.year - (film.year ?? 0)) <= 1 ? entry[lang] : null;
}

/** The opening of the TMDB synopsis: whole sentences, never cut mid-way. */
export function shortSynopsis(overview, lang) {
  if (!overview) return null;
  // tmdb.js falls back to the English overview when there is no Greek one.
  if (lang === "el" && !/\p{Script=Greek}/u.test(overview)) return null;
  // Three letters before the full stop, so "Dr." and "Τζ. Ρ." do not end one.
  const sentences = overview.trim().split(/(?<=[\p{Ll}\p{N}]{3}[»")]?[.!?;…]+)\s+(?=[\p{Lu}«"])/u);
  let text = sentences.shift();
  while (sentences.length > 0 && text.length + sentences[0].length < 200) text += ` ${sentences.shift()}`;
  if (text.length > 320) return null;
  return /[.!?;…»"]$/.test(text) ? text : `${text}.`;
}

/** Why this film, in one line that is always true. */
export function reasonFor(film, signals, { pick, dnaName, screening, lang }) {
  const el = lang !== "en";
  const sameDirector = film.director && signals.directors.get(film.director);
  if (sameDirector) {
    return el
      ? `Του ίδιου σκηνοθέτη με το «${sameDirector}» που διάλεξες.`
      : `By the director of ${sameDirector}, one of your picks.`;
  }
  const source = signals.similar.get(film.id)?.sources[0];
  if (source) return el ? `Πάει μαζί με το «${source}» που διάλεξες.` : `Goes with ${source}, one of your picks.`;
  if (pick === "surprise") {
    return el
      ? `Έξω από τα συνηθισμένα σου: αυτή είναι ταινία για «${screening}».`
      : `Outside your usual: this one belongs to ${screening}.`;
  }
  return el ? `Ταιριάζει στο «${dnaName}» σου.` : `Fits your ${dnaName}.`;
}
