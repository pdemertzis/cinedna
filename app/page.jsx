import Landing from "@/components/Landing";
import { getDNAStrings, isKnownDNA } from "@/lib/dna";
import { SITE_URL } from "@/lib/siteUrl";

const COPY = {
  el: {
    title: "CineDNA — Ανακάλυψε το κινηματογραφικό σου DNA",
    description:
      "Πες μας τρεις ταινίες που αγαπάς. Θα σου πούμε τι σινεμά είσαι και τι να δεις απόψε.",
    shared: (name) => `Βγήκα «${name}». Εσύ;`,
    locale: "el_GR",
  },
  en: {
    title: "CineDNA — Discover your cinematic DNA",
    description:
      "Tell us three films you love. We'll tell you what kind of cinema you are and what to watch tonight.",
    shared: (name) => `I got "${name}". What about you?`,
    locale: "en_US",
  },
};

// A shared result links here (as /s) with ?dna=&film=&lang=, so the preview in chats
// and feeds shows that person's result instead of the generic card.
export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const lang = params.lang === "en" ? "en" : "el";
  const copy = COPY[lang];
  const canonical = lang === "en" ? `${SITE_URL}/?lang=en` : SITE_URL;

  let title = copy.title;
  let image = "/api/og/default";
  if (isKnownDNA(params.dna)) {
    title = copy.shared(getDNAStrings(params.dna, lang).name);
    const query = new URLSearchParams({ dna: params.dna, lang });
    if (typeof params.film === "string") query.set("film", params.film.slice(0, 80));
    image = `/api/og?${query}`;
  }

  return {
    title,
    description: copy.description,
    alternates: {
      canonical,
      languages: { el: SITE_URL, en: `${SITE_URL}/?lang=en`, "x-default": SITE_URL },
    },
    openGraph: {
      title,
      description: copy.description,
      url: canonical,
      siteName: "CineDNA",
      locale: copy.locale,
      type: "website",
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title, description: copy.description, images: [image] },
  };
}

export default async function Page({ searchParams }) {
  const { dna } = await searchParams;
  return <Landing friendDna={isKnownDNA(dna) ? dna : null} />;
}
