import FavouriteButton from "@/components/FavouriteButton";
import { useLanguage } from "@/lib/LanguageContext";
import { ACCOUNTS_ENABLED } from "@/lib/features";

export default function FilmCard({ film, busy, showPoster = true, ...rest }) {
  const { t } = useLanguage();
  const options = film.watchOptions;
  const rows = [
    [t.watch_stream, options?.flatrate],
    [t.watch_rent, options?.rent],
    [t.watch_buy, options?.buy],
  ].filter(([, providers]) => providers?.length > 0);

  return (
    <article className="film-card" aria-busy={busy} {...rest}>
      <div className={showPoster ? "film-card-main" : undefined}>
        {showPoster && (film.poster ? (
          <img className="film-card-poster" src={film.poster} alt="" />
        ) : (
          <div className="film-card-poster" />
        ))}
        <div>
          <h2>{film.title}</h2>
          <p className="note" style={{ marginTop: "8px" }}>
            {[film.year, film.runtime && t.runtime(film.runtime), film.director].filter(Boolean).join(" · ")}
          </p>
          {film.reason && <p className="reason">{film.reason}</p>}
          {ACCOUNTS_ENABLED && <FavouriteButton key={film.id} film={film} />}
        </div>
      </div>
      {/* `why` is what results saved before December 2026 carry. */}
      {(film.about || film.why) && <p className="why">{film.about || film.why}</p>}
      <div className="watch">
        <p className="eyebrow">{t.watch_title}{film.watchCountry ? ` · ${film.watchCountry}` : ""}</p>
        {rows.length === 0 ? (
          <p className="note" style={{ margin: 0 }}>{t.watch_none}</p>
        ) : (
          <dl>
            {rows.map(([label, providers]) => (
              <div key={label} style={{ display: "contents" }}>
                <dt>{label}</dt>
                <dd>
                  {providers.map(({ name, logo }) => (
                    <span key={name}>
                      {logo && <img src={logo} alt="" />}
                      {name}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {rows.length > 0 && (
          <p className="note" style={{ fontSize: "12px" }}>
            {t.watch_source}{" "}
            <a href={options.link || "https://www.justwatch.com"} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
              JustWatch
            </a>
          </p>
        )}
      </div>
    </article>
  );
}
