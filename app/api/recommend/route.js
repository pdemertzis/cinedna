import { NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { computeDNA, filmAxes, screeningOf } from "@/lib/dna";
import {
  addCredits,
  buildCandidatePool,
  collectSignals,
  getFilmById,
  getInputFilm,
  getWatchOptionsForCountry,
  scoreCandidate,
  weightedRandomPick,
} from "@/lib/tmdb";
import { ACCOUNTS_ENABLED } from "@/lib/features";
import { findEra } from "@/lib/eras";
import { findMood, suitsMood } from "@/lib/moods";
import { handwrittenText, reasonFor, shortSynopsis } from "@/lib/filmTexts";
import { rateLimit, getIdentifier } from "@/lib/rateLimit";
import { createClient } from "@/lib/supabase/server";
import { saveRecommendation, updateDnaType, addWatchedFilm } from "@/lib/supabase/db";

const POOL_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_INPUT_FILMS = 5;
const MAX_EXCLUDED = 1000;
const SHORTLIST = 10; // per kind of pick, before looking up directors

const ERRORS = {
  rate_limited: {
    status: 429,
    el: "Πολλά αιτήματα μαζί. Δοκίμασε ξανά σε ένα λεπτό.",
    en: "Too many requests. Please try again in a minute.",
  },
  no_films: {
    status: 400,
    el: "Δεν αναγνωρίσαμε τις ταινίες σου. Διάλεξέ τες από τη λίστα.",
    en: "We couldn't recognise your films. Please pick them from the list.",
  },
  seen_everything: {
    status: 404,
    el: "Δεν βρέθηκε νέα ταινία. Δοκίμασε άλλη διάθεση ή εποχή.",
    en: "No new film found. Try another mood or era.",
  },
  failed: {
    status: 500,
    el: "Κάτι πήγε στραβά. Δοκίμασε ξανά.",
    en: "Something went wrong. Please try again.",
  },
};

function fail(code, lang) {
  const { status, ...text } = ERRORS[code];
  return NextResponse.json({ code, error: text[lang] }, { status });
}

// Accepts the current { id, title } shape and the bare titles that results
// saved by older versions still send.
function parseFilms(films) {
  if (!Array.isArray(films)) return [];
  return films
    .slice(0, MAX_INPUT_FILMS)
    .map((film) => (typeof film === "string" ? { title: film } : film))
    .map((film) => ({
      id: Number.isInteger(film?.id) && film.id > 0 ? film.id : null,
      title: typeof film?.title === "string" ? film.title.slice(0, 200) : "",
    }))
    .filter((film) => film.id || film.title.trim());
}

// The TMDB answers behind a pool are cached by Next for 6 hours; this only
// saves putting them together again on the same server instance.
const pools = new Map();

async function getPool(mood, era) {
  const key = `${mood.id}:${era.id}`;
  const saved = pools.get(key);
  if (saved && saved.expires > Date.now()) return saved.films;
  const films = await buildCandidatePool(mood.queries, era.from, era.to);
  if (films.length > 0) pools.set(key, { films, expires: Date.now() + POOL_TTL_MS });
  return films;
}

/**
 * Three films for tonight: one well known, one that fewer people have seen and
 * one from another screening. Fewer when there are not enough candidates.
 */
async function pickFilms(candidates, signals, dna) {
  const ranked = (films) =>
    films
      .map((film) => ({ ...film, score: scoreCandidate(film, signals, dna.axes) }))
      .sort((a, b) => b.score - a.score || Math.random() - 0.5);

  const byVotes = [...candidates].sort((a, b) => b.votes - a.votes);
  const known = byVotes.slice(0, Math.ceil(byVotes.length * 0.35));
  const hidden = byVotes.slice(known.length);
  // A sequel or a close relative of an input film would be no surprise.
  const elsewhere = known.filter((film) => screeningOf(filmAxes(film)) !== dna.key && !signals.similar.has(film.id));

  const shortlists = [known, hidden, elsewhere].map((films) => ranked(films).slice(0, SHORTLIST));
  const detailed = new Map(
    (await addCredits([...new Map(shortlists.flat().map((film) => [film.id, film])).values()])).map((film) => [film.id, film]),
  );

  const picks = [];
  const choose = (kind, shortlist) => {
    const free = shortlist.map((film) => detailed.get(film.id)).filter((film) => !picks.some((p) => p.id === film.id));
    const film = weightedRandomPick(ranked(free));
    if (film) picks.push({ id: film.id, kind });
  };
  choose("safe", shortlists[0]);
  choose("hidden", shortlists[1]);
  choose("surprise", shortlists[2]);
  return picks;
}

export async function POST(request) {
  let lang = "el";
  try {
    const body = await request.json().catch(() => ({}));
    lang = body?.lang === "en" ? "en" : "el";

    if (!rateLimit(`recommend:${getIdentifier(request)}`, { limit: 60 }).success) return fail("rate_limited", lang);

    const films = parseFilms(body?.films);
    const mood = findMood(body?.mood);
    const era = findEra(body?.era);
    // Country for watch providers (default based on language)
    const country = /^[a-z]{2}$/i.test(body?.country ?? "") ? body.country.toUpperCase() : lang === "el" ? "GR" : "US";
    const excludeIds = Array.isArray(body?.excludeIds) ? body.excludeIds.slice(0, MAX_EXCLUDED).map(Number) : [];

    // One unavailable film must not sink the request; all of them means TMDB
    // is down, which is our problem and not the visitor's choice of films.
    const lookups = await Promise.allSettled(films.map(getInputFilm));
    const inputFilms = lookups.map((lookup) => lookup.value).filter(Boolean);
    if (inputFilms.length === 0) {
      const failed = lookups.find((lookup) => lookup.status === "rejected");
      if (failed) throw failed.reason;
      return fail("no_films", lang);
    }

    const dna = computeDNA(inputFilms);
    const signals = collectSignals(inputFilms);

    // Candidates: the mood's pool plus films similar to the input ones that
    // suit the same mood and era.
    const fitting = new Map();
    for (const film of [...(await getPool(mood, era)), ...[...signals.similar.values()].map(({ film }) => film)]) {
      const fits =
        (film.vote_average ?? 0) >= 6.5 &&
        film.year >= (era.from ?? 0) &&
        film.year <= (era.to ?? Infinity) &&
        suitsMood(film, mood);
      if (fits) fitting.set(film.id, film);
    }
    [...inputFilms.map((film) => film.id), ...excludeIds].forEach((id) => fitting.delete(id));
    if (fitting.size === 0) return fail("seen_everything", lang);

    // Keep to films rated 7 and up unless that leaves too little to choose from.
    const good = [...fitting.values()].filter((film) => film.vote_average >= 7);
    const picks = await pickFilms(good.length >= 30 ? good : [...fitting.values()], signals, dna);

    const details = await Promise.allSettled(picks.map(({ id }) => getFilmById(id, lang)));
    const chosen = details.flatMap((lookup, i) => {
      if (lookup.status === "rejected") return [];
      const full = lookup.value;
      const { kind } = picks[i];
      const screeningKey = screeningOf(filmAxes({ genreIds: full.genres.map((genre) => genre.id) }));
      return {
        id: full.id,
        kind,
        title: full.title,
        year: full.year,
        runtime: full.runtime || null,
        director: full.director,
        poster: full.poster,
        reason: reasonFor(full, signals, { kind, dnaKey: dna.key, screeningKey, mood, lang }),
        about: handwrittenText(full, lang) ?? shortSynopsis(full.overview) ?? shortSynopsis(full.overviewEn),
        watchOptions: getWatchOptionsForCountry(full.watchProviders, country),
        watchCountry: country,
      };
    });
    if (chosen.length === 0) throw details[0].reason;

    if (ACCOUNTS_ENABLED) await saveForUser(dna.key, chosen, inputFilms);

    return NextResponse.json({ dnaKey: dna.key, axes: dna.axes, films: chosen });
  } catch (error) {
    console.error("recommend error:", error);
    Sentry.captureException(error);
    return fail("failed", lang);
  }
}

// Logged-in visitors also get their films saved. Never affects the response.
async function saveForUser(dnaKey, films, inputFilms) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await Promise.all([
      updateDnaType(supabase, dnaKey),
      ...films.map((film) =>
        saveRecommendation(supabase, {
          filmId: film.id,
          filmTitle: film.title,
          filmPoster: film.poster,
          filmYear: film.year,
          dnaType: dnaKey,
          whyText: film.reason,
        }),
      ),
      ...inputFilms.map((film) =>
        addWatchedFilm(supabase, { filmId: film.id, filmTitle: film.title, filmPoster: film.poster, filmYear: film.year }),
      ),
    ]);
  } catch (error) {
    Sentry.captureException(error);
  }
}
