import { ImageResponse } from "next/og";
import { AXES, DNA_TYPES, getDNAStrings, isKnownDNA } from "@/lib/dna";
import { SITE_URL } from "@/lib/siteUrl";

// The built-in font has no italics and draws Greek in a plain sans.
const fonts = Promise.all([
  fetch(new URL("../assets/fonts/eb-garamond-latin.ttf", import.meta.url)).then((r) => r.arrayBuffer()),
  fetch(new URL("../assets/fonts/eb-garamond-greek.ttf", import.meta.url)).then((r) => r.arrayBuffer()),
]);

const COPY = {
  el: { eyebrow: "Εγώ βγήκα", film: "Απόψε βλέπω", question: "Εσύ;" },
  en: { eyebrow: "I got", film: "Tonight I'm watching", question: "What about you?" },
};

/** The picture shared with a result: 1200×630 for link previews, square to save. */
export async function shareCard(request, { width, height }) {
  const { searchParams } = new URL(request.url);
  const key = isKnownDNA(searchParams.get("dna")) ? searchParams.get("dna") : "summer";
  const lang = searchParams.get("lang") === "en" ? "en" : "el";
  const film = (searchParams.get("film") || "").slice(0, 80);
  const copy = COPY[lang];
  const { name } = getDNAStrings(key, lang);
  const traits = DNA_TYPES[key]?.side.map((side, i) => AXES[i][lang][side > 0 ? 1 : 0]).join("  ·  ");
  const square = width === height;
  const [latin, greek] = await fonts;

  return new ImageResponse(
    (
      <div
        style={{
          width, height, display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: square ? 84 : 64, background: "#080808", color: "#e8dcc8",
          fontFamily: "Latin, Greek", fontStyle: "italic", border: "2px solid #c4962a",
        }}
      >
        <div style={{ display: "flex", fontSize: square ? 46 : 38, color: "#a89c86" }}>{copy.eyebrow}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: square ? 128 : 112, lineHeight: 1, color: "#c4962a" }}>{name}</div>
          {traits && <div style={{ display: "flex", marginTop: 26, fontSize: square ? 40 : 34, color: "#a89c86" }}>{traits}</div>}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: "72%" }}>
            {film && <div style={{ display: "flex", fontSize: 30, color: "#a89c86" }}>{copy.film}</div>}
            <div style={{ display: "flex", fontSize: square ? 54 : 44, lineHeight: 1.1 }}>{film || copy.question}</div>
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#c4962a" }}>{new URL(SITE_URL).host}</div>
        </div>
      </div>
    ),
    {
      width,
      height,
      fonts: [
        { name: "Latin", data: latin, style: "italic", weight: 500 },
        { name: "Greek", data: greek, style: "italic", weight: 500 },
      ],
    },
  );
}
