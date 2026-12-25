// ===================================================================
// SMART TEMPLATE ENGINE — personalised Hemingway-style film descriptions
// Uses real TMDB data (overview, tagline, keywords) to create unique
// 2-line descriptions per film, in user's chosen language.
// ===================================================================

// Hand-crafted curated descriptions for ~50 famous films
// (takes priority when title matches)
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
    el: "Δύο άνθρωποι σε έναν στενό διάδρομο. Δεν αγγίζονται ποτέ — και αυτό είναι το παν.",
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
    el: "Κεριά και φυσικό φως σε κάθε κάδρο. Ο Κιούμπρικ κάνει τον 18ο αιώνα να φαίνεται πραγματικός.",
    en: "Candlelight in every frame. Kubrick makes the 18th century feel like it is actually happening.",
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

// Opening phrases — 5 poetic, cinephile-toned variations per DNA type per language.
// One is picked at random each time, so the same film can read differently on a reroll.
const DNA_OPENERS = {
  el: {
    d:  ["Εικόνες που κινούνται σαν όνειρο.", "Ατμόσφαιρα πάνω από αφήγηση.", "Κάτι υπαινικτικό που δεν λύνεται.", "Ο χρόνος εδώ ρέει αλλιώς.", "Ένα κάδρο που μοιάζει να θυμάται όνειρο κάποιου άλλου."],
    st: ["Ερώτημα χωρίς εύκολη απάντηση.", "Σιωπή που λέει περισσότερα από τα λόγια.", "Ηθική που δεν συγχωρεί.", "Μια ταινία που σε κοιτά στα μάτια.", "Μια συνείδηση που δεν σου αφήνει διαφυγή."],
    h:  ["Πρόσωπο που θυμάσαι μετά.", "Απλή ανθρώπινη αλήθεια.", "Στιγμή που μετρά.", "Κάτι μικρό που γίνεται μεγάλο.", "Η καθημερινότητα, κινηματογραφημένη σαν να είναι ιερή."],
    of: ["Κάθε κάδρο μελετημένο.", "Η φόρμα είναι το μήνυμα.", "Κινηματογράφος που ξέρει τι κάνει.", "Γεωμετρία και φως σε συνομιλία.", "Ένας σκηνοθέτης που σχεδιάζει σαν αρχιτέκτονας."],
    r:  ["Μελαγχολία που είναι όμορφη.", "Έρωτας που αφήνει σημάδι.", "Ατμόσφαιρα που μένει μετά τους τίτλους.", "Κάτι που χάθηκε πριν ειπωθεί.", "Ένας πόνος τόσο κομψός που μοιάζει με τραγούδι."],
    c:  ["Κάτι για τον κόσμο όπως πραγματικά είναι.", "Εξουσία που αποκαλύπτεται.", "Κοινωνία κάτω από μικροσκόπιο.", "Αυτό που δεν θέλουμε να δούμε.", "Μια κάμερα που δεν διστάζει να κατηγορήσει."],
    ea: ["Μεγάλη ιστορία, μεγάλοι χαρακτήρες.", "Αφήγηση που κρατά από την αρχή.", "Μύθος σε κινούμενη εικόνα.", "Η κλίμακα έχει σημασία εδώ.", "Μια εποποιία που χωράει μέσα της γενιές."],
    op: ["Κάτι κάτω από την επιφάνεια.", "Εμμονή που δεν εξηγείται.", "Το ασυνείδητο ως σκηνικό.", "Μια ταινία που μένει στο σώμα.", "Ένας εφιάλτης που μοιάζει πολύ λογικός."],
    n:  ["Τοπίο που αναπνέει.", "Φύση ως δύναμη — όχι φόντο.", "Σιωπή που έχει βάρος.", "Ο χώρος είναι πρωταγωνιστής.", "Ένας άνεμος που κουβαλά όλη την ταινία."],
    pp: ["Ευφυΐα με ελαφράδα.", "Χιούμορ που δεν χάνει τη σοβαρότητά του.", "Παιχνίδι με φόρμα και ιδέες.", "Κάτι που σε κάνει να γελάς και μετά να σκέφτεσαι.", "Μια ειρωνεία τόσο λεπτή που χρειάζεται δεύτερη θέαση."],
    a:  ["Animation ως σοβαρή γλώσσα.", "Φαντασία που αγγίζει αλήθεια.", "Εικόνες που δεν χρειάζονται εξήγηση.", "Ο κόσμος χτισμένος από το μηδέν.", "Ένα πινέλο που ζωγραφίζει συναίσθημα καρέ προς καρέ."],
    ve: ["Ρυθμός και αφηγηματική ακρίβεια.", "Είδος στην τελειότητά του.", "Craftsmanship που δεν κρύβεται.", "Όλα στη θέση τους — και αυτό είναι το θαύμα.", "Ένας μηχανισμός που δεν χάνει ποτέ τον παλμό του."],
  },
  en: {
    d:  ["Images that move like a dream.", "Atmosphere over narrative.", "Something suggestive that does not resolve.", "Time flows differently here.", "A frame that seems to remember someone else's dream."],
    st: ["A question without an easy answer.", "Silence that says more than words.", "Morality that does not forgive.", "A film that looks you in the eye.", "A conscience that leaves you nowhere to hide."],
    h:  ["A face you remember after.", "Simple human truth.", "A moment that counts.", "Something small that becomes large.", "The everyday, filmed as if it were sacred."],
    of: ["Every frame deliberate.", "The form is the message.", "Cinema that knows exactly what it is doing.", "Geometry and light in conversation.", "A director who composes like an architect."],
    r:  ["A melancholy that is beautiful.", "Love that leaves a mark.", "Atmosphere that lingers after the credits.", "Something lost before it was said.", "A heartbreak elegant enough to sound like a song."],
    c:  ["Something about the world as it actually is.", "Power revealed.", "Society under a microscope.", "What we do not want to see.", "A camera that refuses to look away from blame."],
    ea: ["A big story, big characters.", "Narrative that holds from beginning to end.", "Myth in moving images.", "Scale matters here.", "An epic wide enough to hold generations."],
    op: ["Something beneath the surface.", "Obsession without explanation.", "The unconscious as a setting.", "A film that stays in the body.", "A nightmare that makes too much sense."],
    n:  ["Landscape that breathes.", "Nature as force — not background.", "Silence that has weight.", "Space is the protagonist.", "A wind that carries the whole film on its back."],
    pp: ["Intelligence with lightness.", "Humour that does not lose its seriousness.", "Play with form and ideas.", "Something that makes you laugh, then think.", "An irony so precise it needs a second viewing."],
    a:  ["Animation as a serious language.", "Fantasy that touches truth.", "Images that need no explanation.", "A world built from nothing.", "A brush painting feeling one frame at a time."],
    ve: ["Rhythm and narrative precision.", "Genre at its finest.", "Craftsmanship that does not hide.", "Everything in its place — and that is the miracle.", "A machine that never loses its pulse."],
  },
};

// Mood-based closing connectors
const MOOD_CLOSERS = {
  el: {
    calm:      ["Η ταινία έχει τον χρόνο της — και σου δίνει χρόνο.", "Κάτι ήρεμο που δεν χρειάζεται να εξηγηθεί."],
    challenge: ["Δεν αφήνει τα πράγματα εκεί που τα βρήκε.", "Κάτι θα σε κρατά να σκέφτεσαι μετά."],
    escape:    ["Σε πηγαίνει κάπου αλλού — χωρίς να λέει πού.", "Δύο ώρες μακριά από τον κόσμο σου."],
    thought:   ["Κάτι θα αλλάξει τη γωνία από την οποία βλέπεις.", "Μια εικόνα που θα σε συνοδεύει."],
    beauty:    ["Υπάρχουν κάδρα εδώ που δεν ξεχνιούνται εύκολα.", "Κάθε πλάνο είναι αυτοτελές έργο."],
    tension:   ["Κάτι χτίζεται αργά — και όταν σπάει, το νιώθεις.", "Η αγωνία εδώ είναι σωματική."],
  },
  en: {
    calm:      ["The film has its own time — and gives you time.", "Something quiet that needs no explanation."],
    challenge: ["It does not leave things where it found them.", "Something will keep you thinking after."],
    escape:    ["It takes you somewhere else — without saying where.", "Two hours away from your world."],
    thought:   ["Something will shift the angle from which you see.", "An image that will stay with you."],
    beauty:    ["There are frames here that do not easily leave you.", "Every shot is a self-contained work."],
    tension:   ["Something builds slowly — and when it breaks, you feel it.", "The tension here is physical."],
  },
};

// First sentence of the TMDB overview, whole: cutting its opening words used
// to leave ungrammatical fragments.
function extractImage(overview, lang) {
  if (!overview || overview.length < 20) return null;
  // tmdb.js falls back to the English overview when there is no Greek one.
  if (lang === "el" && !/\p{Script=Greek}/u.test(overview)) return null;

  // Take first sentence
  const firstSentence = overview.split(/[.!?]/)[0].trim();
  if (firstSentence.length < 15 || firstSentence.length > 200) return null;

  // Capitalize first letter
  let cleaned = firstSentence.charAt(0).toUpperCase() + firstSentence.slice(1);

  // Ensure ending punctuation
  if (!/[.!?]$/.test(cleaned)) cleaned += ".";

  return cleaned;
}

// True random selector — used for openers/closers so reroll feels alive
// rather than locked to one fixed phrase per film.
function pickRandom(array) {
  if (!array || array.length === 0) return "";
  const index = Math.floor(Math.random() * array.length);
  return array[index];
}

function normalizeTitle(title = "") {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Turn the recommendation engine's matchReasons (director / shared keywords /
// TMDB similarity) into one short, human sentence explaining the connection
// to the films the user already gave us.
function buildConnectionLine(matchReasons, lang) {
  if (!Array.isArray(matchReasons) || matchReasons.length === 0) return "";

  const directorReason = matchReasons.find((r) => r.type === "director");
  if (directorReason?.director) {
    return lang === "en"
      ? `Same hand behind the camera: ${directorReason.director} directed one of your films too.`
      : `Το ίδιο μάτι πίσω από την κάμερα: ${directorReason.director}, όπως και σε μια από τις δικές σου ταινίες.`;
  }

  const similarReason = matchReasons.find((r) => r.type === "similar" && r.films?.length);
  if (similarReason) {
    const sourceTitle = similarReason.films[0];
    return lang === "en"
      ? `Fans of ${sourceTitle} also love this one.`
      : `Όσοι αγάπησαν το «${sourceTitle}» αγαπούν και αυτή.`;
  }

  // TMDB keywords only exist in English, so they never go into Greek text.
  const keywordReason = matchReasons.find((r) => r.type === "keyword" && r.keywords?.length);
  if (keywordReason && lang === "en") {
    return `It shares something with your picks: ${keywordReason.keywords[0]}.`;
  }

  return "";
}

// ===================================================================
// MAIN GENERATOR
// ===================================================================
export function generateWhy(film, dnaType, mood, lang = "el", matchReasons = []) {
  const connectionLine = buildConnectionLine(matchReasons, lang);

  // 1. Hand-written texts. Matched on the English title plus year (±1 for
  // festival vs. release dates): Greek titles never match these keys, and
  // title alone would describe the wrong "Oldboy" or "Psycho".
  const curated = CURATED[normalizeTitle(film?.titleEn || film?.title || "")];
  if (curated && Math.abs(curated.year - (film?.year ?? 0)) <= 1) {
    const base = lang === "en" ? curated.en : curated.el;
    return connectionLine ? `${base} ${connectionLine}` : base;
  }

  // 2. Build smart template from TMDB data
  const dnaKey = (typeof dnaType === "object" && dnaType?.key) ? dnaType.key : (dnaType || "d");

  const openers = DNA_OPENERS[lang]?.[dnaKey] || DNA_OPENERS[lang]?.d || [];
  const closers = MOOD_CLOSERS[lang]?.[mood] || MOOD_CLOSERS[lang]?.thought || [];

  // Pick opener and closer at random — same film can read differently on reroll
  const opener = pickRandom(openers);
  const closer = pickRandom(closers);

  // Try to extract an image from overview (in user's language — tmdb.js handles this)
  const image = extractImage(film?.overview, lang);

  // Taglines come from TMDB in English only
  const tagline = lang === "en" && film?.tagline && film.tagline.length > 10 && film.tagline.length < 120
    ? film.tagline
    : null;

  // COMPOSE — three strategies based on available data, plus the connection
  // line appended at the end when we have one.

  // Strategy A: We have an image from overview → use it as the concrete hook
  if (image) {
    return [opener, image, closer, connectionLine].filter(Boolean).join(" ");
  }

  // Strategy B: We have a tagline → quote it in context
  if (tagline) {
    return [opener, `"${tagline}"`, closer, connectionLine].filter(Boolean).join(" ");
  }

  // Strategy C: Pure DNA + mood template with director/year context
  const directorLine = film?.director
    ? (lang === "en"
        ? `A film by ${film.director}${film.year ? ` (${film.year})` : ""}.`
        : `Σκηνοθεσία: ${film.director}${film.year ? ` (${film.year})` : ""}.`)
    : "";

  return [opener, directorLine, closer, connectionLine].filter(Boolean).join(" ");
}
