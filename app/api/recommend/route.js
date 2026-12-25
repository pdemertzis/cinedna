import { NextResponse } from "next/server";
import { kv } from "@vercel/kv";
import * as Sentry from "@sentry/nextjs";
import { DNA_TYPES, computeDNA, getDNAStrings } from "@/lib/dna";
import {
  addCredits,
  buildCandidatePool,
  collectSignals,
  getFilmById,
  getInputFilm,
  getWatchOptionsForCountry,
  preferWellRated,
  scoreCandidate,
  weightedRandomPick,
} from "@/lib/tmdb";
import { ACCOUNTS_ENABLED } from "@/lib/features";
import { generateWhy } from "@/lib/hemingway";
import filmDescriptions from "@/lib/film-descriptions.json";
import { rateLimit, getIdentifier } from "@/lib/rateLimit";
import { createClient } from "@/lib/supabase/server";
import { saveRecommendation, updateDnaType, addWatchedFilm } from "@/lib/supabase/db";

const POOL_TTL_SECONDS = 21600; // 6 hours
const SHORTLIST = 30; // best matches by cheap signals
const MAX_INPUT_FILMS = 5;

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
    el: "Δεν βρέθηκε νέα ταινία για αυτή την εποχή. Δοκίμασε άλλη.",
    en: "No new film found for this era. Try a different one.",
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
// saved by older versions still send on reroll.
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

function parseEraToRange(era) {
  switch (era) {
    case "Κλασικές": case "Classic":
      return { yearFrom: 1900, yearTo: 1979 };
    case "Σύγχρονες": case "Modern":
      return { yearFrom: 1980, yearTo: new Date().getFullYear() };
    case "Νέες": case "New":
      return { yearFrom: 2000, yearTo: new Date().getFullYear() };
    default:
      return { yearFrom: undefined, yearTo: undefined };
  }
}

function getPoolCacheKey(dnaKey, yearFrom, yearTo) {
  return `pool:v2:${dnaKey}:${yearFrom || "any"}:${yearTo || "any"}`;
}

async function getOrBuildPool(dnaKey, dna, yearFrom, yearTo, era) {
  const cacheKey = getPoolCacheKey(dnaKey, yearFrom, yearTo);

  try {
    const cached = await kv.get(cacheKey);
    if (Array.isArray(cached) && cached.length > 0) {
      return cached;
    }
  } catch (error) {
    // KV unavailable — fall through to a fresh build instead of failing the request.
    console.error("recommend: kv.get failed, continuing without cache:", error);
    Sentry.captureException(error);
  }

  const pool = await buildCandidatePool(dna.pool_queries, yearFrom, yearTo, era);

  if (pool.length === 0) return pool;

  try {
    await kv.set(cacheKey, pool, { ex: POOL_TTL_SECONDS });
  } catch (error) {
    // Caching is best-effort; the request still succeeds without it.
    console.error("recommend: kv.set failed, continuing without cache:", error);
    Sentry.captureException(error);
  }

  return pool;
}

export async function POST(request) {
  let lang = "el";
  try {
    const body = await request.json().catch(() => ({}));
    lang = body?.lang === "en" ? "en" : "el";

    const { success } = await rateLimit(`recommend:${getIdentifier(request)}`, {
      limit: 60,
      windowSeconds: 60,
    });
    if (!success) return fail("rate_limited", lang);

    const films = parseFilms(body?.films);
    const mood = typeof body?.mood === "string" ? body.mood : "";
    const era = typeof body?.era === "string" ? body.era : "";
    // Country code for watch providers (default based on language)
    const country = /^[a-z]{2}$/i.test(body?.country ?? "")
      ? body.country.toUpperCase()
      : (lang === "el" ? "GR" : "US");
    const excludeIds = Array.isArray(body?.excludeIds) ? body.excludeIds.map(Number) : [];
    const lockedDnaKey = Object.hasOwn(DNA_TYPES, body?.lockedDnaKey ?? "")
      ? body.lockedDnaKey
      : null;

    // One unavailable film must not sink the request; all of them means TMDB
    // is down, which is our problem and not the visitor's choice of films.
    const lookups = await Promise.allSettled(films.map(getInputFilm));
    const inputFilms = lookups.map((lookup) => lookup.value).filter(Boolean);
    if (inputFilms.length === 0) {
      const failed = lookups.find((lookup) => lookup.status === "rejected");
      if (failed) throw failed.reason;
      return fail("no_films", lang);
    }

    const computed = computeDNA(inputFilms.map((film) => film.genreIds), mood, era);
    const dnaKey = lockedDnaKey ?? computed.primary.key;
    const dna = DNA_TYPES[dnaKey];
    const { yearFrom, yearTo } = parseEraToRange(era);

    const signals = collectSignals(inputFilms);
    const pool = await getOrBuildPool(dnaKey, dna, yearFrom, yearTo, era);

    // Candidates: the archetype's pool plus films similar to the input ones
    // that fit the archetype and era but were not in the pool.
    const candidates = new Map(pool.map((film) => [film.id, film]));
    for (const { film } of signals.similar.values()) {
      const fits =
        (film.vote_average ?? 0) >= 6.5 &&
        film.year >= (yearFrom ?? 0) &&
        film.year <= (yearTo ?? Infinity) &&
        film.genreIds.some((id) => dna.tmdb_genres.includes(id));
      if (fits && !candidates.has(film.id)) candidates.set(film.id, film);
    }
    [...inputFilms.map((film) => film.id), ...excludeIds].forEach((id) => candidates.delete(id));
    if (candidates.size === 0) return fail("seen_everything", lang);

    // Shortlist on what we already know, then look up director and keywords
    // only for those and pick. Shuffle first: ties are the norm, and the pool
    // is ordered by rating, so the same few films would always win.
    const byScore = (list) =>
      list
        .map((film) => ({ ...film, score: scoreCandidate(film, signals), tie: Math.random() }))
        .sort((a, b) => b.score - a.score || b.tie - a.tie);
    const all = [...candidates.values()];
    const wellRated = new Set(preferWellRated(all, SHORTLIST));
    const eligible = all.filter((film) => wellRated.has(film) || signals.similar.has(film.id));
    const shortlist = byScore(eligible).slice(0, SHORTLIST);
    const picked = weightedRandomPick(byScore(await addCredits(shortlist)));

    const full = await getFilmById(picked.id, lang);
    const { name: dnaName, desc: dnaDesc } = getDNAStrings(dnaKey, lang);

    // Extract watch providers for user's country
    const watchOptions = full?.watchProviders
      ? getWatchOptionsForCountry(full.watchProviders, country)
      : null;

    const filmForResponse = {
      id: full.id,
      title: full.title,
      year: full.year,
      director: full.director,
      poster: full.poster,
      overview: full.overview,
      tagline: full.tagline,
      watchOptions,
      watchCountry: country,
    };

    // What actually connects this pick to the user's films, for the "why" text.
    const matchReasons = [];
    if (full.director && signals.directors.has(full.director)) {
      matchReasons.push({ type: "director", director: full.director });
    }
    const sharedKeywords = full.keywordIds
      .map((id) => signals.keywords.get(id))
      .filter(Boolean);
    if (sharedKeywords.length > 0) matchReasons.push({ type: "keyword", keywords: sharedKeywords });
    const similarTo = signals.similar.get(full.id)?.sources;
    if (similarTo) matchReasons.push({ type: "similar", films: similarTo });
    filmForResponse.matchReasons = matchReasons;

    // Check curated descriptions first (keyed by TMDB film ID as string).
    // These are hand-written in Greek, so the fallback applies for English
    // requests and for any film without a curated entry.
    const curatedDescription =
      lang === "el" ? filmDescriptions[String(filmForResponse.id)] : null;

    // Generate personalised why (uses TMDB data for uniqueness)
    filmForResponse.why = curatedDescription
      ? curatedDescription
      : generateWhy(
          { ...filmForResponse, titleEn: full.titleEn },
          dna,
          mood,
          lang,
          matchReasons,
        );

    // Logged-in users get their recommendation saved server-side; anonymous
    // users keep working entirely off localStorage, so failures here must
    // never affect the response.
    try {
      const supabase = ACCOUNTS_ENABLED ? await createClient() : null;
      const user = (await supabase?.auth.getUser())?.data.user;
      if (user) {
        await saveRecommendation(supabase, {
          filmId: filmForResponse.id,
          filmTitle: filmForResponse.title,
          filmPoster: filmForResponse.poster,
          filmYear: filmForResponse.year,
          dnaType: dnaKey,
          whyText: filmForResponse.why,
        });
        await updateDnaType(supabase, dnaKey);
        await Promise.all(
          inputFilms.map((f) =>
            addWatchedFilm(supabase, { filmId: f.id, filmTitle: f.title, filmPoster: f.poster, filmYear: f.year })
          )
        );
      }
    } catch (error) {
      Sentry.captureException(error);
    }

    return NextResponse.json({
      dnaKey,
      dnaName,
      dnaDesc,
      // On reroll the archetype is locked, and the page keeps these two as
      // they were first shown.
      dnaSecondary: !lockedDnaKey && computed.secondary
        ? {
            key: computed.secondary.key,
            name_el: computed.secondary.name,
            name_en: computed.secondary.name_en,
          }
        : null,
      dnaConfidence: lockedDnaKey ? null : computed.confidence,
      film: filmForResponse,
    });
  } catch (error) {
    console.error("recommend error:", error);
    Sentry.captureException(error);
    return fail("failed", lang);
  }
}
