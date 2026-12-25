// Supabase writes made by the recommend route for logged-in users. Anonymous users (no session) are no-ops — localStorage
// remains the source of truth for them.

export async function saveRecommendation(client, { filmId, filmTitle, filmPoster, filmYear, dnaType, whyText }) {
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;
  const { data, error } = await client
    .from("recommendations")
    .insert({
      user_id: user.id,
      film_id: filmId,
      film_title: filmTitle,
      film_poster: filmPoster || null,
      film_year: filmYear || null,
      dna_type: dnaType,
      why_text: whyText || null,
    })
    .select()
    .single();
  if (error) { console.error("saveRecommendation error:", error); return null; }
  return data;
}

export async function addWatchedFilm(client, { filmId, filmTitle, filmPoster, filmYear }) {
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;
  const { data, error } = await client
    .from("watched_films")
    .upsert(
      { user_id: user.id, film_id: filmId, film_title: filmTitle, film_poster: filmPoster || null, film_year: filmYear || null },
      { onConflict: "user_id,film_id" }
    )
    .select()
    .single();
  if (error) { console.error("addWatchedFilm error:", error); return null; }
  return data;
}

export async function updateDnaType(client, dnaType) {
  const { data: { user } } = await client.auth.getUser();
  if (!user) return;
  await client.from("profiles").upsert({ id: user.id, dna_type: dnaType }, { onConflict: "id" });
}
