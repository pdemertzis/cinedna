const TMDB_BASE_URL = "https://api.themoviedb.org/3";

function getApiKey() {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) throw new Error("Missing TMDB_API_KEY in environment variables.");
  return apiKey;
}

async function tmdbFetch(path, params = {}, { revalidate = 0 } = {}) {
  const apiKey = getApiKey();
  const searchParams = new URLSearchParams({
    api_key: apiKey,
    language: params.language || "en-US",
    ...params,
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  let response;
  try {
    response = await fetch(`${TMDB_BASE_URL}${path}?${searchParams.toString()}`, {
      method: "GET",
      next: { revalidate },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`TMDB request failed (${response.status}): ${errorText}`);
  }

  return response.json();
}

function getYearFromDate(dateString) {
  if (!dateString) return null;
  const year = Number.parseInt(dateString.slice(0, 4), 10);
  return Number.isNaN(year) ? null : year;
}

function getDirectorFromCredits(credits) {
  if (!credits?.crew?.length) return null;
  const director = credits.crew.find((person) => person.job === "Director");
  return director?.name ?? null;
}

function toPosterUrl(path) {
  if (!path) return null;
  return `https://image.tmdb.org/t/p/w500${path}`;
}

// Check if a string is mostly Latin/Greek characters (readable by our users)
function isReadableScript(text) {
  if (!text) return false;
  // Count Latin, Greek, and common punctuation chars vs total
  const readable = (text.match(/[\u0020-\u024F\u0370-\u03FF\u1F00-\u1FFF0-9]/g) || []).length;
  return readable / text.length > 0.8;
}

function mapBasicFilm(movie) {
  return {
    id: movie.id,
    title: movie.title,
    year: getYearFromDate(movie.release_date),
    poster: toPosterUrl(movie.poster_path),
    vote_average: movie.vote_average || null,
    genreIds: movie.genre_ids ?? [],
  };
}

// TMDB tags about production or release, not about what the film is like.
const UNTELLING_KEYWORD = /stinger|^based on|woman director|remake|sequel|independent film/i;

const DAY = 86400; // film metadata barely changes, so a day of caching is safe

// Pick the film a typed title most likely means: an exact title match first
// (the best known one if several), otherwise TMDB's own top result.
export function pickSearchMatch(results = [], title = "") {
  const wanted = title.trim().toLowerCase();
  const exact = results
    .filter((r) => [r.title, r.original_title].some((t) => t?.toLowerCase() === wanted))
    .sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0));
  return exact[0] ?? results[0] ?? null;
}

async function findFilmId(title) {
  const data = await tmdbFetch("/search/movie", {
    query: title.trim(),
    include_adult: "false",
    page: "1",
  }, { revalidate: DAY });
  return pickSearchMatch(data?.results, title)?.id ?? null;
}

/**
 * Everything the recommendation needs to know about one input film, in a
 * single TMDB call. Takes the id chosen in the autocomplete; results saved by
 * older versions only have a title, so those are looked up first.
 */
export async function getInputFilm({ id, title }) {
  const filmId = id ?? (await findFilmId(title));
  if (!filmId) return null;
  const details = await tmdbFetch(`/movie/${filmId}`, {
    append_to_response: "credits,keywords,recommendations",
  }, { revalidate: DAY });
  return {
    ...mapBasicFilm(details),
    genreIds: (details.genres ?? []).map((genre) => genre.id),
    director: getDirectorFromCredits(details.credits),
    keywords: (details.keywords?.keywords ?? [])
      .filter(({ name }) => !UNTELLING_KEYWORD.test(name))
      .slice(0, 10),
    recommendations: (details.recommendations?.results ?? [])
      .filter((movie) => (movie.vote_count || 0) >= 50)
      .map(mapBasicFilm),
  };
}

// IMPROVED getFilmById:
// - English UI: always returns English title/overview (clean, consistent)
// - Greek UI: prefers Greek title IF readable, else falls back to English.
//   Never returns Korean/Chinese/Japanese/Arabic script titles to the user.
export async function getFilmById(id, lang = "en") {
  if (!id) return null;

  // Always fetch English version first — it's our reliable baseline
  const detailsEn = await tmdbFetch(`/movie/${id}`, {
    append_to_response: "credits,keywords,watch/providers",
    language: "en-US",
  }, { revalidate: DAY });

  // For Greek UI, also fetch Greek version to prefer Greek title/overview
  let detailsEl = null;
  if (lang === "el") {
    try {
      detailsEl = await tmdbFetch(`/movie/${id}`, {
        language: "el-GR",
      }, { revalidate: DAY });
    } catch {
      detailsEl = null;
    }
  }

  // Decide final title:
  // - English UI → English title
  // - Greek UI → Greek title if TMDB has a proper Greek localisation
  //              AND it's in readable script.
  //              Otherwise → English title.
  let finalTitle = detailsEn.title;
  let finalOverview = detailsEn.overview || "";

  if (lang === "el" && detailsEl) {
    // TMDB sometimes returns original_title (Korean/Japanese etc.) as "title"
    // when no proper Greek localisation exists. We check if Greek title is
    // actually different from original AND readable.
    const greekTitle = detailsEl.title;
    const isProperGreek =
      greekTitle &&
      greekTitle !== detailsEn.original_title &&
      isReadableScript(greekTitle);

    if (isProperGreek) finalTitle = greekTitle;

    // Greek overview if available and readable
    if (detailsEl.overview && detailsEl.overview.trim() && isReadableScript(detailsEl.overview)) {
      finalOverview = detailsEl.overview;
    }
  }

  // Director name stays Latin (from credits, which are in English)
  const director = getDirectorFromCredits(detailsEn.credits);

  // Extract keywords (in English — they're tags, not user-facing directly)
  const keywordEntries = detailsEn.keywords?.keywords || [];
  const keywords = keywordEntries.map((k) => k.name);
  const keywordIds = keywordEntries.map((k) => k.id);

  // Extract watch providers
  const providers = detailsEn["watch/providers"]?.results || {};

  return {
    id: detailsEn.id,
    title: finalTitle,
    titleEn: detailsEn.title,
    overview: finalOverview,
    tagline: detailsEn.tagline || "",
    runtime: detailsEn.runtime,
    genres: detailsEn.genres ?? [],
    keywords,
    keywordIds,
    vote_average: detailsEn.vote_average,
    year: getYearFromDate(detailsEn.release_date),
    release_date: detailsEn.release_date,
    director,
    poster: toPosterUrl(detailsEn.poster_path),
    backdrop: toPosterUrl(detailsEn.backdrop_path),
    watchProviders: providers,
  };
}

// Get streaming/rent/buy options for a specific country (ISO 3166-1 code)
// countryCode: "GR", "US", "GB", etc.
export function getWatchOptionsForCountry(watchProviders, countryCode = "GR") {
  if (!watchProviders) return null;
  const country = watchProviders[countryCode.toUpperCase()];
  if (!country) return null;
  return {
    link: country.link || null,
    flatrate: (country.flatrate || []).map((p) => ({
      name: p.provider_name,
      logo: p.logo_path ? `https://image.tmdb.org/t/p/w92${p.logo_path}` : null,
    })),
    rent: (country.rent || []).map((p) => ({
      name: p.provider_name,
      logo: p.logo_path ? `https://image.tmdb.org/t/p/w92${p.logo_path}` : null,
    })),
    buy: (country.buy || []).map((p) => ({
      name: p.provider_name,
      logo: p.logo_path ? `https://image.tmdb.org/t/p/w92${p.logo_path}` : null,
    })),
  };
}

// Pages of 20 films fetched per pool, shared between the archetype's queries.
const POOL_PAGES = 30;
const POOL_CONCURRENCY = 10;

// Classic-era films accumulate far fewer TMDB votes over the decades than
// recent releases, so applying the same vote_count.gte threshold as
// Modern/New eras would starve the pool of classics. Lower the bar for them.
function getVoteCountThreshold(era) {
  switch (era) {
    case "Κλασικές": case "Classic":
      return "50";
    default:
      return "100";
  }
}

/**
 * Build an archetype's candidate pool.
 * @param {number[][]} queries genre combinations. Within one combination TMDB
 *   requires ALL genres (comma = AND), so an archetype lists several small
 *   combinations: asking for adventure + drama + western + war at once
 *   matches no film at all.
 */
export async function buildCandidatePool(queries, yearFrom, yearTo, era) {
  const baseParams = {
    include_adult: "false",
    include_video: "false",
    sort_by: "vote_average.desc",
    "vote_count.gte": getVoteCountThreshold(era),
    "vote_average.gte": "6.5",
  };
  if (yearFrom) baseParams["primary_release_date.gte"] = `${yearFrom}-01-01`;
  if (yearTo) baseParams["primary_release_date.lte"] = `${yearTo}-12-31`;

  const discover = (genres, page) =>
    tmdbFetch(
      "/discover/movie",
      { ...baseParams, with_genres: genres.join(","), page: String(page) },
      { revalidate: 21600 },
    );

  // Page 1 of every combination tells how many more pages exist. If they all
  // fail TMDB is down, which is an error and not an empty pool.
  const firstPages = await Promise.allSettled(queries.map((genres) => discover(genres, 1)));
  if (firstPages.every((r) => r.status === "rejected")) throw firstPages[0].reason;

  const pagesPerQuery = Math.floor(POOL_PAGES / queries.length);
  const films = new Map();
  const addAll = (data) =>
    (data?.results ?? []).forEach((movie) => films.set(movie.id, mapBasicFilm(movie)));

  const remaining = [];
  firstPages.forEach((result, i) => {
    if (result.status === "rejected") return;
    addAll(result.value);
    const last = Math.min(result.value?.total_pages || 1, pagesPerQuery);
    for (let page = 2; page <= last; page++) remaining.push([queries[i], page]);
  });

  for (let i = 0; i < remaining.length; i += POOL_CONCURRENCY) {
    const batch = remaining.slice(i, i + POOL_CONCURRENCY);
    const results = await Promise.allSettled(batch.map(([genres, page]) => discover(genres, page)));
    results.forEach((result) => result.status === "fulfilled" && addAll(result.value));
  }

  return [...films.values()];
}

// What the input films have in common with possible recommendations.
export function collectSignals(inputFilms) {
  const directors = new Set();
  const keywords = new Map(); // id -> name
  const decades = new Set();
  const similar = new Map(); // film id -> { film, sources: input film titles }

  for (const input of inputFilms) {
    if (input.director) directors.add(input.director);
    if (input.year) decades.add(Math.floor(input.year / 10));
    input.keywords.forEach(({ id, name }) => keywords.set(id, name));
    for (const film of input.recommendations) {
      const entry = similar.get(film.id) ?? { film, sources: [] };
      entry.sources.push(input.title);
      similar.set(film.id, entry);
    }
  }
  return { directors, keywords, decades, similar };
}

// Higher = closer to the input films. Director and keywords only count once
// the candidate has been through addCredits().
export function scoreCandidate(film, signals) {
  let score = 3 * (signals.similar.get(film.id)?.sources.length ?? 0);
  if (film.director && signals.directors.has(film.director)) score += 2;
  const shared = (film.keywordIds ?? []).filter((id) => signals.keywords.has(id)).length;
  score += Math.min(shared * 2, 4);
  if (film.year && signals.decades.has(Math.floor(film.year / 10))) score += 1;
  return score;
}

// /discover and /recommendations omit director and keywords, so fetch them for
// the shortlist. A film whose lookup fails stays in, just without the bonus.
export async function addCredits(films) {
  return Promise.all(
    films.map(async (film) => {
      try {
        const details = await tmdbFetch(`/movie/${film.id}`, {
          append_to_response: "credits,keywords",
        }, { revalidate: DAY });
        return {
          ...film,
          director: getDirectorFromCredits(details.credits),
          keywordIds: (details.keywords?.keywords ?? []).map((k) => k.id),
        };
      } catch {
        return film;
      }
    }),
  );
}

// Prefer well-rated films, relaxing the bar rather than running out of choice.
export function preferWellRated(films, minimum = 5) {
  for (const bar of [7.5, 7.0]) {
    const good = films.filter((film) => (film.vote_average ?? 0) >= bar);
    if (good.length >= minimum) return good;
  }
  return films;
}

// Random, but closer matches come up more often (weight = score + 1).
export function weightedRandomPick(films) {
  const total = films.reduce((sum, film) => sum + (film.score ?? 0) + 1, 0);
  let random = Math.random() * total;
  for (const film of films) {
    random -= (film.score ?? 0) + 1;
    if (random <= 0) return film;
  }
  return films[films.length - 1] ?? null;
}
