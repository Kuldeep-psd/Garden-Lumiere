import { X } from "lucide-react";
import { impactValue } from "../../lib/mappings";
import type { Film } from "../../types/film";

type FilmPanelProps = {
  film: Film | null;
  onClose: () => void;
};

type DetailField = {
  label: string;
  value: string;
  wide?: boolean;
};

export function FilmPanel({ film, onClose }: FilmPanelProps) {
  if (!film) return null;
  const impact = impactValue(film);
  const genres = [film.primaryGenre, ...film.secondaryGenres].join(" / ");
  const fields = [
    { label: "Runtime", value: `${film.runtimeMinutes} min` },
    { label: "Country", value: film.country.join(", ") },
    { label: "Source", value: film.sourceMaterial },
    film.originalLanguage.length ? { label: "Language", value: film.originalLanguage.join(", ") } : undefined,
    film.letterboxdRating ? { label: "Letterboxd", value: film.letterboxdRating.toFixed(1) } : undefined,
    film.imdbRating ? { label: "IMDb", value: film.imdbRating.toFixed(1) } : undefined,
    film.imdbVotes ? { label: "IMDb votes", value: film.imdbVotes.toLocaleString() } : undefined,
    film.metacriticScore ? { label: "Metacritic", value: String(film.metacriticScore) } : undefined,
    { label: "Co-production", value: film.internationalCoproduction ? "International" : "No" },
    film.keyAccolade ? { label: "Accolade", value: film.keyAccolade, wide: true } : undefined,
    film.imdbId ? { label: "IMDb ID", value: film.imdbId } : undefined,
    film.tmdbId ? { label: "TMDB ID", value: String(film.tmdbId) } : undefined,
  ].filter((field): field is DetailField => Boolean(field));

  return (
    <section className="film-panel" aria-live="polite" aria-label={`${film.title} film details`}>
      <button type="button" className="icon-button close-button" onClick={onClose} aria-label="Close film details" title="Close details">
        <X size={17} />
      </button>

      <header className="film-panel-heading">
        <p className="eyebrow">{film.year} / {genres}</p>
        <h2 className={film.title.length > 34 ? "is-long-title" : undefined}>{film.title}</h2>
        <p className="director">Directed by {film.director.join(", ")}</p>
      </header>

      <div className="film-scorecard">
        <div>
          <span>Personal rating</span>
          <strong>{film.personalRating.toFixed(1)}</strong>
          <small>/ 10</small>
        </div>
        <div>
          <span>Personal impact</span>
          <strong>{impact.toFixed(1)}</strong>
          <small>/ 10</small>
        </div>
      </div>

      <dl className="film-stats">
        {fields.map(({ label, value, wide }) => (
          <div key={label} className={wide ? "is-wide" : undefined}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {film.impactNote && (
        <blockquote className="personal-note">
          <span>Afterimage</span>
          {film.impactNote}
        </blockquote>
      )}
    </section>
  );
}
