"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { createClient } from "@/lib/supabase/client";

// Heart on the film card. Rendered only while accounts are switched on.
export default function FavouriteButton({ film }) {
  const { t } = useLanguage();
  const [user, setUser] = useState(null);
  const [rowId, setRowId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setUser(data?.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let current = true;
    createClient()
      .from("favourite_films")
      .select("id")
      .eq("user_id", user.id)
      .eq("film_id", film.id)
      .maybeSingle()
      .then(({ data }) => current && setRowId(data?.id ?? null));
    return () => {
      current = false;
    };
  }, [user, film.id]);

  const toggle = async () => {
    if (!user) return setMessage(t.login_to_favourite);
    const table = createClient().from("favourite_films");
    const { data, error } = rowId
      ? await table.delete().eq("id", rowId)
      : await table
          .insert({
            user_id: user.id,
            film_id: film.id,
            film_title: film.title,
            film_poster: film.poster,
            film_year: film.year,
          })
          .select("id")
          .single();
    setMessage(error ? t.generic_error : "");
    if (!error) setRowId(data?.id ?? null);
  };

  return (
    <>
      <button type="button" className="link-button" aria-pressed={Boolean(rowId)} onClick={toggle}>
        {rowId ? "♥" : "♡"} {t.favourite}
      </button>
      {message && <span className="note" role="status">{message}</span>}
    </>
  );
}
