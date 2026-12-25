"use client";

import { useLanguage } from "@/lib/LanguageContext";
import Link from "next/link";

const content = {
  el: {
    lang: "Ελληνικά",
    title: "Πολιτική Απορρήτου",
    subtitle: "Τελευταία ενημέρωση: Δεκέμβριος 2026",
    intro:
      "Σεβόμαστε τα δεδομένα σου. Αυτή η πολιτική εξηγεί τι μαζεύουμε, γιατί, και πώς μπορείς να τα διαγράψεις.",
    sections: [
      {
        title: "1. Υπεύθυνος Επεξεργασίας",
        body: `Υπεύθυνος επεξεργασίας των προσωπικών σου δεδομένων είναι:\n\nΠέτρος Δεμερτζής\n📧 pdemertzis@gmail.com\n🌐 cinedna.site\n\nΕάν έχεις οποιαδήποτε ερώτηση για τα δεδομένα σου, επικοινώνησε μαζί μας στο παραπάνω email.`,
      },
      {
        title: "2. Δεδομένα που συλλέγουμε",
        body: `**Όταν χρησιμοποιείς το CineDNA:**
• Οι ταινίες, η διάθεση και η εποχή (αν τη φιλτράρεις) στέλνονται στον server μας για να βγει η πρόταση. Δεν τις αποθηκεύουμε σε βάση δεδομένων.
• Το αποτέλεσμα και το ιστορικό σου μένουν μόνο στον browser σου (localStorage).
• Η διεύθυνση IP σου κρατιέται για περίπου ένα λεπτό, για προστασία από κατάχρηση.

**Λογαριασμοί:**
Οι λογαριασμοί είναι προσωρινά κλειστοί. Αν είχες φτιάξει παλιότερα, κρατάμε το email σου, τις ταινίες, το DNA και τις προτάσεις σου, μέχρι να ζητήσεις διαγραφή.

**Δεν ζητάμε και δεν κρατάμε:**
• Κωδικούς ή στοιχεία πληρωμής
• Ακριβή τοποθεσία
• Επαφές ή στοιχεία τρίτων`,
      },
      {
        title: "3. Πώς χρησιμοποιούμε τα δεδομένα",
        body: `• Για να σου βγάλουμε DNA και πρόταση.\n• Για να προστατεύσουμε την υπηρεσία από κατάχρηση.\n• Για να βρίσκουμε τεχνικά σφάλματα και να βλέπουμε συνολικά πόσο χρησιμοποιείται το site.\n\nΔεν στέλνουμε email. **Δεν πουλάμε και δεν νοικιάζουμε τα δεδομένα σου.**`,
      },
      {
        title: "4. Νομική βάση επεξεργασίας (GDPR)",
        body: `• **Εκτέλεση σύμβασης** (άρθ. 6 παρ. 1β GDPR): για την πρόταση που ζήτησες.\n• **Έννομο συμφέρον** (άρθ. 6 παρ. 1στ GDPR): για ασφάλεια, διόρθωση σφαλμάτων και συγκεντρωτικά στατιστικά.`,
      },
      {
        title: "5. Υποεπεξεργαστές & υποδομή",
        body: `• **Vercel** — φιλοξενία του site και ανώνυμα στατιστικά.\n• **Upstash** — προσωρινή μνήμη και όρια χρήσης (IP για περίπου ένα λεπτό).\n• **Sentry** — καταγραφή τεχνικών σφαλμάτων.\n• **TMDB** — στοιχεία ταινιών. Οι αφίσες φορτώνουν από τους δικούς του servers, οπότε βλέπει τη διεύθυνση IP σου, όπως κάθε site που στέλνει εικόνες.\n• **Supabase** (Φρανκφούρτη) — στοιχεία παλιών λογαριασμών.`,
      },
      {
        title: "6. Cookies & Tracking",
        body: `Δεν χρησιμοποιούμε cookies διαφήμισης, Google Analytics ή pixels τρίτων.\n\n• **localStorage** — για το ιστορικό και τη γλώσσα σου.\n• **Vercel Analytics** — καταμέτρηση επισκέψεων χωρίς cookies.`,
      },
      {
        title: "7. Τα δικαιώματά σου (GDPR)",
        body: `Ως χρήστης εντός ΕΕ/ΕΟΧ έχεις δικαίωμα:\n\n• **Πρόσβασης** — να ζητήσεις αντίγραφο των δεδομένων σου.\n• **Διόρθωσης** — να διορθώσεις ανακριβή δεδομένα.\n• **Διαγραφής** — να ζητήσεις οριστική διαγραφή του λογαριασμού και όλων των δεδομένων σου με email στην παρακάτω διεύθυνση.\n• **Φορητότητας** — να λάβεις τα δεδομένα σου σε μορφή JSON.\n• **Εναντίωσης** — να αντιταχθείς στην επεξεργασία βάσει εννόμου συμφέροντος.\n• **Ανάκλησης συγκατάθεσης** — οποτεδήποτε, χωρίς αιτιολογία.\n\nΓια άσκηση δικαιωμάτων: pdemertzis@gmail.com — απάντηση εντός 30 ημερών.\n\nΈχεις επίσης δικαίωμα καταγγελίας στην **Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα** (dpa.gr).`,
      },
      {
        title: "8. Διατήρηση δεδομένων",
        body: `• Ιστορικό: στη συσκευή σου, μέχρι να σβήσεις τα δεδομένα του site από τον browser.\n• Διεύθυνση IP για τα όρια χρήσης: περίπου ένα λεπτό.\n• Παλιοί λογαριασμοί: μέχρι να ζητήσεις διαγραφή.`,
      },
      {
        title: "9. Ασφάλεια",
        body: `• Η σύνδεση με το site είναι κρυπτογραφημένη (HTTPS).\n• Στους παλιούς λογαριασμούς, κάθε χρήστης έχει πρόσβαση μόνο στα δικά του στοιχεία.\n• Δεν κρατάμε κωδικούς.`,
      },
      {
        title: "10. Αλλαγές στην πολιτική",
        body: `Αν αλλάξει κάτι σημαντικό, θα το γράψουμε εδώ και θα ενημερώσουμε την ημερομηνία στην κορυφή της σελίδας.`,
      },
      {
        title: "11. Επικοινωνία",
        body: `📧 pdemertzis@gmail.com`,
      },
    ],
  },
  en: {
    lang: "English",
    title: "Privacy Policy",
    subtitle: "Last updated: December 2026",
    intro:
      "We respect your data. This policy explains what we collect, why, and how you can delete it.",
    sections: [
      {
        title: "1. Data Controller",
        body: `The controller of your personal data is:\n\nPetros Demertzis\n📧 pdemertzis@gmail.com\n🌐 cinedna.site\n\nFor any questions about your data, contact us at the email above.`,
      },
      {
        title: "2. Data We Collect",
        body: `**When you use CineDNA:**
• Your films, mood and era (if you filter by it) are sent to our server to work out the recommendation. We do not store them in a database.
• Your result and history stay only in your browser (localStorage).
• Your IP address is kept for about one minute, to prevent abuse.

**Accounts:**
Accounts are closed for now. If you created one earlier, we keep your email, films, DNA and recommendations until you ask us to delete them.

**We never ask for or keep:**
• Passwords or payment details
• Precise location
• Contacts or other people's data`,
      },
      {
        title: "3. How We Use Your Data",
        body: `• To work out your DNA and recommendation.\n• To protect the service from abuse.\n• To find technical errors and see, in total, how much the site is used.\n\nWe do not send emails. **We do not sell or rent your data.**`,
      },
      {
        title: "4. Legal Basis for Processing (GDPR)",
        body: `• **Contract performance** (Art. 6(1)(b) GDPR): for the recommendation you asked for.\n• **Legitimate interest** (Art. 6(1)(f) GDPR): for security, error fixing and aggregate statistics.`,
      },
      {
        title: "5. Sub-processors & Infrastructure",
        body: `• **Vercel** — hosting and anonymous statistics.\n• **Upstash** — temporary memory and usage limits (IP for about one minute).\n• **Sentry** — technical error logging.\n• **TMDB** — film data. Posters load from its servers, so it sees your IP address, like any site that serves images.\n• **Supabase** (Frankfurt) — data of earlier accounts.`,
      },
      {
        title: "6. Cookies & Tracking",
        body: `We do not use advertising cookies, Google Analytics or third-party pixels.\n\n• **localStorage** — for your history and language.\n• **Vercel Analytics** — visit counting without cookies.`,
      },
      {
        title: "7. Your Rights (GDPR)",
        body: `As a user within the EU/EEA you have the right to:\n\n• **Access** — request a copy of your data.\n• **Rectification** — correct inaccurate data.\n• **Erasure** — request permanent deletion of your account and all data by emailing the address below.\n• **Portability** — receive your data in JSON format.\n• **Objection** — object to processing based on legitimate interest.\n• **Withdrawal of consent** — at any time, without justification.\n\nTo exercise your rights: pdemertzis@gmail.com — response within 30 days.\n\nYou also have the right to lodge a complaint with the **Hellenic Data Protection Authority** (dpa.gr).`,
      },
      {
        title: "8. Data Retention",
        body: `• History: on your device, until you clear the site's data in your browser.\n• IP address for usage limits: about one minute.\n• Earlier accounts: until you ask for deletion.`,
      },
      {
        title: "9. Security",
        body: `• The connection to the site is encrypted (HTTPS).\n• In earlier accounts, each user can reach only their own data.\n• We keep no passwords.`,
      },
      {
        title: "10. Changes to This Policy",
        body: `If something important changes, we will write it here and update the date at the top of the page.`,
      },
      {
        title: "11. Contact",
        body: `📧 pdemertzis@gmail.com`,
      },
    ],
  },
};

export default function PrivacyPage() {
  const { lang } = useLanguage();
  const t = content[lang];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e8dcc8]">
      {/* Content */}
      <main className="max-w-3xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="mb-12">
          <p className="[font-family:var(--font-label)] text-xs text-[#c9a84c] tracking-[0.2em] uppercase mb-3">
            cinedna.site
          </p>
          <h1 className="[font-family:var(--font-body)] text-5xl font-light text-[#e8dcc8] mb-3">
            {t.title}
          </h1>
          <p className="[font-family:var(--font-label)] text-xs text-[#8a8a8a] mb-6">{t.subtitle}</p>
          <p className="[font-family:var(--font-body)] text-lg text-[#a09070] italic leading-relaxed">
            {t.intro}
          </p>
          <div className="mt-6 h-px bg-gradient-to-r from-[#c9a84c]/40 via-[#c9a84c]/10 to-transparent" />
        </div>

        {/* GDPR Quick-summary card */}
        <div className="mb-10 p-5 border border-[#c9a84c]/20 bg-[#c9a84c]/5">
          <p className="[font-family:var(--font-label)] text-xs text-[#c9a84c] tracking-wider uppercase mb-3">
            {lang === "el" ? "Σύντομη Ανακεφαλαίωση" : "Quick Summary"}
          </p>
          <ul className="space-y-1.5">
            {(lang === "el"
              ? [
                  "✓ Δωρεάν — χωρίς διαφημίσεις, χωρίς πώληση δεδομένων",
                  "✓ Χωρίς λογαριασμό και χωρίς email",
                  "✓ Το ιστορικό σου μένει στη συσκευή σου",
                  "✓ Μπορείς να διαγράψεις τα πάντα οποτεδήποτε",
                  "✓ Κανένα cookie διαφήμισης ή third-party tracker",
                ]
              : [
                  "✓ Free — no ads, no data selling",
                  "✓ No account and no email needed",
                  "✓ Your history stays on your device",
                  "✓ You can delete everything at any time",
                  "✓ No advertising cookies or third-party trackers",
                ]
            ).map((item, i) => (
              <li
                key={i}
                className="[font-family:var(--font-body)] text-[1rem] text-[#b8a890]"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Sections */}
        <div className="space-y-10">
          {t.sections.map((section, i) => (
            <section key={i}>
              <h2 className="[font-family:var(--font-body)] text-2xl font-semibold text-[#c9a84c] mb-3">
                {section.title}
              </h2>
              <div className="[font-family:var(--font-body)] text-[1.05rem] text-[#b8a890] leading-relaxed whitespace-pre-line">
                {section.body.split(/\*\*(.*?)\*\*/g).map((part, j) =>
                  j % 2 === 1 ? (
                    <strong key={j} className="text-[#e8dcc8] font-semibold">
                      {part}
                    </strong>
                  ) : (
                    <span key={j}>{part}</span>
                  )
                )}
              </div>
            </section>
          ))}
        </div>

        {/* Footer nav */}
        <div className="mt-16 pt-8 border-t border-[#1a1a1a] flex flex-wrap gap-6 items-center">
          <Link
            href="/terms"
            className="[font-family:var(--font-label)] text-xs text-[#c9a84c] hover:text-[#e8dcc8] transition-colors tracking-wider"
          >
            {lang === "el" ? "→ Όροι Χρήσης" : "→ Terms of Use"}
          </Link>
          <Link
            href="/"
            className="[font-family:var(--font-label)] text-xs text-[#8a8a8a] hover:text-[#8a8a8a] transition-colors tracking-wider"
          >
            {lang === "el" ? "← Αρχική" : "← Home"}
          </Link>
        </div>
      </main>
    </div>
  );
}
