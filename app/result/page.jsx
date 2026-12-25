"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { track } from "@vercel/analytics";
import FilmCard from "@/components/FilmCard";
import TopBackButton from "@/components/TopBackButton";
import { DNA_TYPES, getDNAStrings } from "@/lib/dna";
import { ERAS, findEra } from "@/lib/eras";
import { useLanguage } from "@/lib/LanguageContext";
import { requestFilm } from "@/lib/recommend";
import { SITE_URL } from "@/lib/siteUrl";
import { getHistory } from "@/lib/storage";

export default function ResultPage() {
  return (
    <Suspense>
      <Result />
    </Suspense>
  );
}

function Result() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();
  const [history, setHistory] = useState(null); // newest first; null until read
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = getHistory();
    if (saved.length === 0) {
      router.replace("/onboarding");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage exists only after mount
    setHistory(saved);
    track("result_viewed", { dnaKey: saved[0].dnaKey });
  }, [router]);

  if (!history) return null;

  const index = Math.min(Math.max(Number(searchParams.get("index")) || 0, 0), history.length - 1);
  const result = history[index];
  const { film, dnaKey } = result;
  const dna = getDNAStrings(dnaKey, lang);
  const currentEra = findEra(result.era);

  const show = (next) => router.replace(next === 0 ? "/result" : `/result?index=${next}`, { scroll: false });

  const findAnother = async (era) => {
    setBusy(true);
    setError("");
    try {
      const { history: updated } = await requestFilm({
        films: result.inputFilms ?? [],
        mood: result.mood,
        era: era.id,
        lang,
        previous: result,
      });
      setHistory(updated);
      show(0);
    } catch (err) {
      setError(err.message || t.generic_error);
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    track("share_clicked", { dnaKey, method: "link" });
    // The landing page reads these to show this result in the link preview.
    const url = `${SITE_URL}/?${new URLSearchParams({ dna: dnaKey, lang, film: film.title })}`;
    const text = t.share_text(dna.name, film.title);
    try {
      if (navigator.share) {
        await navigator.share({ title: "CineDNA", text, url });
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      if (err.name !== "AbortError") setError(t.generic_error); // AbortError: visitor closed the share sheet
    }
  };

  return (
    <main className="page">
      <TopBackButton onClick={() => router.push("/")} />
      <section>
        <p className="eyebrow">{t.dna_label}</p>
        <h1 className="page-title dna-name">{dna.name}</h1>
        {result.dnaSecondary && (
          <p className="note" style={{ marginTop: "8px" }}>
            {t.with_elements_of(getDNAStrings(result.dnaSecondary.key, lang).name)}
          </p>
        )}
        {result.dnaConfidence != null && (
          <div className="match">
            <span>{t.match}</span>
            <span className="match-bar">
              <span style={{ width: `${result.dnaConfidence}%` }} />
            </span>
            <span>{result.dnaConfidence}%</span>
          </div>
        )}
        <p className="lead" style={{ color: "var(--cream)", marginTop: "18px" }}>
          {DNA_TYPES[dnaKey]?.[`explanation_${lang}`] ?? dna.desc}
        </p>

        <div className="section">
          <p className="eyebrow">{index === 0 ? t.rec_label : t.earlier_film}</p>
          <FilmCard film={film} busy={busy} />
        </div>

        {error && <p className="note is-error" role="alert">{error}</p>}
        <div className="actions">
          <button type="button" className="btn-cta" disabled={busy} onClick={() => findAnother(currentEra)}>
            {busy ? t.searching_film : t.another}
          </button>
          <button type="button" className="btn-secondary" style={{ minHeight: "48px" }} onClick={share}>
            {copied ? t.copied : t.share}
          </button>
        </div>

        <div className="section">
          <p className="eyebrow" id="era-label" style={{ margin: 0 }}>{t.era_filter}</p>
          <div className="eras" role="group" aria-labelledby="era-label">
            {ERAS.map((era) => (
              <button
                key={era.id}
                type="button"
                className="era"
                aria-pressed={era.id === currentEra.id}
                disabled={busy}
                onClick={() => {
                  if (era.id === currentEra.id) return;
                  track("era_selected", { era: era.id });
                  findAnother(era);
                }}
              >
                {era[lang]}
              </button>
            ))}
          </div>
        </div>

        {history.length > 1 && (
          <nav className="history-nav" aria-label={t.profile_tab}>
            <button type="button" aria-label={t.older} disabled={index === history.length - 1} onClick={() => show(index + 1)}>←</button>
            <span>{t.profile_tab} {history.length - index} / {history.length}</span>
            <button type="button" aria-label={t.newer} disabled={index === 0} onClick={() => show(index - 1)}>→</button>
          </nav>
        )}

        <div className="actions" style={{ borderTop: "1px solid var(--borders)", paddingTop: "18px" }}>
          <button type="button" className="link-button" onClick={() => router.push("/onboarding")}>
            {t.new_dna}
          </button>
          <a
            className="link-button"
            style={{ display: "inline-flex", alignItems: "center" }}
            href={`/api/og/square?${new URLSearchParams({ dna: dnaKey, lang, film: film.title })}`}
            download={`cinedna-${dnaKey}.png`}
            onClick={() => track("share_clicked", { dnaKey, method: "download" })}
          >
            {t.download_card}
          </a>
          <a
            className="link-button"
            style={{ display: "inline-flex", alignItems: "center" }}
            href="https://forms.gle/UmJXTXYnsZUbsCoZ9"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.feedback}
          </a>
        </div>
      </section>
    </main>
  );
}
