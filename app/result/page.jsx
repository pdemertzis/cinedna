"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { track } from "@vercel/analytics";
import FilmCard from "@/components/FilmCard";
import TopBackButton from "@/components/TopBackButton";
import { AXES, getDNAStrings } from "@/lib/dna";
import { ERAS, findEra } from "@/lib/eras";
import { useLanguage } from "@/lib/LanguageContext";
import { MOODS, findMood } from "@/lib/moods";
import { requestFilms } from "@/lib/recommend";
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
  const [filmIndex, setFilmIndex] = useState(0);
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
  const { dnaKey, films } = result;
  const film = films[filmIndex] ?? films[0];
  const dna = getDNAStrings(dnaKey, lang);
  const currentEra = findEra(result.era);
  const currentMood = findMood(result.mood);

  const show = (next) => {
    setFilmIndex(0);
    router.replace(next === 0 ? "/result" : `/result?index=${next}`, { scroll: false });
  };

  const findOthers = async ({ mood = currentMood, era = currentEra } = {}) => {
    setBusy(true);
    setError("");
    try {
      setHistory(await requestFilms({ films: result.inputFilms ?? [], mood: mood.id, era: era.id, lang }));
      show(0);
      document.getElementById("films")?.scrollIntoView({ block: "start" });
    } catch (err) {
      setError(err.message || t.generic_error);
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    track("share_clicked", { dnaKey, method: "link" });
    // The landing page reads these to show this result in the link preview.
    // /s is the landing page too, under a path that counts visits from shares.
    const url = `${SITE_URL}/s?${new URLSearchParams({ dna: dnaKey, lang, film: film.title })}`;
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
        {dna.desc && <p className="lead" style={{ color: "var(--cream)" }}>{dna.desc}</p>}
        {result.axes && (
          <ul className="axes">
            {AXES.map((axis, i) => {
              const value = result.axes[i];
              const [low, high] = axis[lang];
              return (
                <li key={axis.id}>
                  <span className={value < 0 ? "is-side" : undefined}>{low}</span>
                  <span className="axis-line" aria-hidden="true">
                    <span style={{ left: `${50 + value * 46}%` }} />
                  </span>
                  <span className={value >= 0 ? "is-side" : undefined}>{high}</span>
                </li>
              );
            })}
          </ul>
        )}

        <div className="section" id="films">
          <p className="eyebrow">{films.length > 1 ? t.films_tonight : t.films_earlier}</p>
          {films.length > 1 && (
            <div className="film-tabs" role="tablist" aria-label={t.films_tonight}>
              {films.map(({ id, kind, title, poster }, i) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`film-tab-${i}`}
                  aria-selected={film.id === id}
                  aria-controls="film-panel"
                  aria-label={`${t.kinds[kind]}: ${title}`}
                  onClick={() => {
                    track("film_opened", { kind });
                    setFilmIndex(i);
                  }}
                >
                  {poster ? <img src={poster} alt="" /> : <span className="no-poster">{title}</span>}
                  <small>{t.kinds[kind]}</small>
                </button>
              ))}
            </div>
          )}
          <FilmCard
            film={film}
            busy={busy}
            {...(films.length > 1 && {
              showPoster: false, // the tabs above already show it
              id: "film-panel",
              role: "tabpanel",
              "aria-labelledby": `film-tab-${films.indexOf(film)}`,
            })}
          />
        </div>

        {error && <p className="note is-error" role="alert">{error}</p>}
        <div className="actions">
          <button type="button" className="btn-cta" disabled={busy} onClick={() => findOthers()}>
            {busy ? t.searching_film : t.another}
          </button>
          <button type="button" className="btn-secondary" style={{ minHeight: "48px" }} onClick={share}>
            {copied ? t.copied : t.share}
          </button>
        </div>

        <Filter label={t.mood_filter} options={MOODS.map((mood) => [mood, mood[lang].label])} current={currentMood} busy={busy}
          onPick={(mood) => {
            track("mood_selected", { mood: mood.id });
            findOthers({ mood });
          }}
        />
        <Filter label={t.era_filter} options={ERAS.map((era) => [era, era[lang]])} current={currentEra} busy={busy}
          onPick={(era) => {
            track("era_selected", { era: era.id });
            findOthers({ era });
          }}
        />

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

function Filter({ label, options, current, busy, onPick }) {
  return (
    <div className="section" role="group" aria-label={label}>
      <p className="eyebrow" style={{ margin: 0 }}>{label}</p>
      <div className="eras">
        {options.map(([option, text]) => (
          <button
            key={option.id}
            type="button"
            className="era"
            aria-pressed={option.id === current.id}
            disabled={busy}
            onClick={() => option.id !== current.id && onPick(option)}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
