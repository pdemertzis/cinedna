# CineDNA

Bilingual (Greek / English) web app. Pick 3 to 5 films and a mood; get one of 12
cinematic archetypes and one film to watch. Under the result, ask for another
film or limit it to an era. Live at
[cinedna.site](https://cinedna.site).

## Run it

```bash
npm install
cp .env.example .env.local   # TMDB_API_KEY is the only one needed to start
npm run dev
npm test
npm run lint && npm run build
```

Without Vercel KV (Redis) the app still works: each server instance keeps its own
pools and rate limits. Without Supabase, sign-in and saved history do not work.

## How a recommendation is made

1. `app/onboarding` sends the chosen films (TMDB ids) and mood to
   `POST /api/recommend`.
2. `lib/dna.js` compares the films' genres with each archetype. Rare genres
   count more than common ones, and the mood only tips close calls. The
   era never changes the archetype, only the years of the film (`lib/eras.js`).
3. `lib/tmdb.js` builds the archetype's pool from several small genre
   combinations (`pool_queries`), cached for 6 hours, and adds films TMDB lists
   as similar to the input ones.
4. The 30 closest candidates are scored on similarity, director, keywords and
   decade. One is drawn at random, weighted by score.
5. The "why" text comes from `lib/film-descriptions.json` (by TMDB id), then
   the hand-written texts in `lib/hemingway.js` (by English title and year),
   then a template.

When adding to `film-descriptions.json`, check the id on TMDB first. Half of
the original entries described a different film.

## Sharing

A shared result links to `/?dna=<key>&film=<title>&lang=<el|en>`. The landing
page looks the same, but its preview image shows that result (`/api/og`).

## Switched-off features

Accounts and social posting are off by default. Their code stays; turn them on
with `NEXT_PUBLIC_ACCOUNTS_ENABLED=1` and `SOCIAL_POSTING_ENABLED=1`
(`lib/features.js`). While accounts are off, history lives in the browser.

## Database

Run `supabase/schema.sql` in the Supabase SQL editor. It creates `profiles`,
`recommendations`, `watched_films` and `favourite_films` with row level
security. Free Supabase projects are paused after a week without use.

## Deploy

Vercel, from `main`. Environment variables are listed in `.env.example`. The
weekly social post runs from `vercel.json`, Mondays at 10:00 UTC.
