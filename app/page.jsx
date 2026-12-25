import Landing from "@/components/Landing";
import { DNA_TYPES, getDNAStrings } from "@/lib/dna";
import { SITE_URL } from "@/lib/siteUrl";

const COPY = {
  el: {
    title: "CineDNA — Ανακάλυψε το κινηματογραφικό σου DNA",
    description:
      "Βάλε 3 ταινίες που αγαπάς και ανακάλυψε το κινηματογραφικό σου DNA. Προσωποποιημένες προτάσεις ταινιών που δεν θα έβρισκες μόνος σου.",
    shared: (name) => `Το κινηματογραφικό μου DNA: ${name}. Το δικό σου;`,
    locale: "el_GR",
  },
  en: {
    title: "CineDNA — Discover your cinematic DNA",
    description:
      "Pick 3 films you love and discover your cinematic DNA. Personal film recommendations you wouldn't have found on your own.",
    shared: (name) => `My cinematic DNA: ${name}. What's yours?`,
    locale: "en_US",
  },
};

// A shared result links here with ?dna=&film=&lang=, so the preview in chats
// and feeds shows that person's result instead of the generic card.
export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const lang = params.lang === "en" ? "en" : "el";
  const copy = COPY[lang];
  const canonical = lang === "en" ? `${SITE_URL}/?lang=en` : SITE_URL;

  let title = copy.title;
  let image = "/api/og/default";
  if (typeof params.dna === "string" && Object.hasOwn(DNA_TYPES, params.dna)) {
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
  const known = typeof dna === "string" && Object.hasOwn(DNA_TYPES, dna);
  return <Landing friendDna={known ? dna : null} />;
}
