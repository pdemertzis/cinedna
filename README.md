# CineDNA

Bilingual (Greek / English) web app. Pick 3 to 5 films you love and what you
want tonight; get one of eight cinema screenings ("DNA") and three films to
watch. Live at [cinedna.site](https://cinedna.site).

## Run it

```bash
npm install
cp .env.example .env.local   # TMDB_API_KEY is the only one needed to start
npm run dev
npm test
npm run lint && npm run build
```

Without Supabase, sign-in and saved history do not work.

## How a recommendation is made

1. `app/onboarding` sends the chosen films (TMDB ids) and mood to
   `POST /api/recommend`.
2. `lib/dna.js` places every film on three axes: dark/light, real/imaginary,
   close/big. It uses genres, budget and running time. The average of the films
   gives one of eight screenings. The mood and era never change it.
3. `lib/moods.js` decides which films suit tonight. `lib/tmdb.js` collects up to
   600 of them and adds films TMDB lists as similar to the input ones.
4. Candidates are scored on similarity, director, keywords, decade and distance
   on the axes. Three are drawn, weighted by score: a well-known one, one with
   fewer votes, and one from another screening.
5. `lib/filmTexts.js` writes the reason (same director, similar film, or the
   screening it fits) and the description: our own line if there is one,
   otherwise the opening of the TMDB synopsis.

The genre leanings in `lib/dna.js` were fitted on 126 well-known films sorted by
hand. After changing them, run `npm test`: every screening must still recognise
its own films.

The twelve earlier characters live on in `OLD_NAMES`, for old links and history.

When adding to `film-descriptions.json`, check the id on TMDB first. Half of
the original entries described a different film.

## Sharing

A shared result links to `/s?dna=<key>&film=<title>&lang=<el|en>`; older links
to `/?dna=` still work. The landing
page looks the same, but its preview image shows that result (`/api/og`).

## Counting where visitors come from

The free Vercel plan shows visits per path, not UTM tags or custom events. So
each channel has its own link to the home page: `/go/reddit`, `/go/letterboxd`,
`/go/x`, `/go/meta` and `/go/ph`. Shared results arrive on `/s`. Read them in
Vercel, Analytics, Pages. To add a channel, add its name in `next.config.mjs`.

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
