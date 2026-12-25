"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";

export const MIN_FILMS = 3;
export const MAX_FILMS = 5;

// One search box that fills a row of posters. Tapping a poster removes it.
export default function FilmPicker({ films, onChange }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState(""); // "" | "loading" | "empty" | "error"
  const inputRef = useRef(null);
  const requestRef = useRef(0);
  const timerRef = useRef(null);
  const full = films.length >= MAX_FILMS;

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const search = (text) => {
    setQuery(text);
    clearTimeout(timerRef.current);
    // Answers to anything typed earlier are ignored from here on.
    const request = ++requestRef.current;
    const wanted = text.trim();
    if (wanted.length < 2) {
      setResults([]);
      setStatus("");
      return;
    }
    setStatus("loading");
    timerRef.current = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(wanted)}`);
        const data = await response.json();
        if (request !== requestRef.current) return;
        if (!response.ok) throw new Error();
        setResults(data);
        setActive(0);
        setStatus(data.length === 0 ? "empty" : "");
      } catch {
        if (request !== requestRef.current) return;
        setResults([]);
        setStatus("error");
      }
    }, 250);
  };

  const available = results.filter((movie) => !films.some((film) => film.id === movie.id));

  const pick = (movie) => {
    onChange([...films, { id: movie.id, title: movie.title, poster: movie.poster }]);
    search("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") return search("");
    if (available.length === 0) return;
    if (event.key === "Enter") {
      event.preventDefault();
      pick(available[Math.min(active, available.length - 1)]);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const move = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + move + available.length) % available.length);
    }
  };

  const message = { loading: t.searching, empty: t.no_results, error: t.generic_error }[status];

  return (
    <>
      <ul className="film-slots" aria-label={t.your_films}>
        {Array.from({ length: MAX_FILMS }, (_, i) => {
          const film = films[i];
          if (!film) {
            const optional = i >= MIN_FILMS ? " is-optional" : "";
            return (
              <li key={`empty-${i}`} className={`film-slot is-empty${optional}`} aria-hidden="true">
                {i >= MIN_FILMS ? "+" : i + 1}
              </li>
            );
          }
          return (
            <li key={film.id} className="film-slot is-filled">
              {film.poster ? (
                <img src={film.poster} alt="" />
              ) : (
                <span className="film-title">{film.title}</span>
              )}
              <button
                type="button"
                aria-label={`${t.remove_film}: ${film.title}`}
                onClick={() => onChange(films.filter((other) => other.id !== film.id))}
              >
                <span aria-hidden="true">×</span>
              </button>
            </li>
          );
        })}
      </ul>

      {!full && (
        <div className="film-search">
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label={t.step1_placeholder}
            aria-expanded={available.length > 0}
            aria-controls="film-results"
            aria-activedescendant={available.length > 0 ? `film-result-${active}` : undefined}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            value={query}
            placeholder={t.step1_placeholder}
            onChange={(event) => search(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          {available.length > 0 && (
            <ul id="film-results" className="film-results" role="listbox" aria-label={t.step1_placeholder}>
              {available.map((movie, i) => (
                <li
                  key={movie.id}
                  id={`film-result-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(movie)}
                >
                  {movie.poster ? <img src={movie.poster} alt="" /> : <span className="no-poster" />}
                  <span>
                    <strong>{movie.title}</strong>
                    <small>{movie.year ?? ""}</small>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className={`note${status === "error" ? " is-error" : ""}`} aria-live="polite">
            {message ?? ""}
          </p>
        </div>
      )}
    </>
  );
}
