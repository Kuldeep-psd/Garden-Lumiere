import { ImageOff, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { flowerForFilm, patternNames } from "../../lib/flowerMapping";
import { familyGuide } from "../../lib/mappingGuide";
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

function FilmPoster({ film }: { film: Film }) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(film.posterUrl ? "loading" : "error");

  return (
    <figure className="film-poster" data-status={status}>
      {film.posterUrl && status !== "error" ? (
        <img
          src={film.posterUrl}
          alt={`${film.title} (${film.year}) poster`}
          width={480}
          height={720}
          decoding="async"
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("error")}
        />
      ) : (
        <div className="film-poster-unavailable">
          <ImageOff size={22} aria-hidden="true" />
          <span>Poster unavailable</span>
        </div>
      )}
    </figure>
  );
}

export function FilmPanel({ film, onClose }: FilmPanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const focusWithin = useRef(false);
  const keyboardSelection = useRef(false);
  const restoreOnClose = useRef(false);
  const titleId = useId();
  useEffect(() => {
    const rememberFocus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target !== document.body && !panelRef.current?.contains(target) && !target.closest('[aria-modal="true"]')) returnFocusRef.current = target;
    };
    document.addEventListener("focusin", rememberFocus);
    return () => document.removeEventListener("focusin", rememberFocus);
  }, []);
  useLayoutEffect(() => {
    if (!film) {
      if (restoreOnClose.current) {
        const previous = returnFocusRef.current;
        const target = previous?.isConnected && previous.getClientRects().length && !previous.closest("[inert]") ? previous : document.querySelector<HTMLElement>("[data-garden-index-toggle]");
        target?.focus({ preventScroll: true });
      }
      restoreOnClose.current = false;
      focusWithin.current = false;
      return;
    }
    if (panelRef.current) panelRef.current.scrollTop = 0;
    const previous = returnFocusRef.current;
    const lostListButton = previous?.matches("[data-film-id]") && !previous.isConnected;
    const lostPanelControl = keyboardSelection.current && focusWithin.current && document.activeElement === document.body;
    // A nonmodal panel never takes focus from a connected index control or a garden click.
    if (lostListButton || lostPanelControl) headingRef.current?.focus({ preventScroll: true });
    if (lostListButton) returnFocusRef.current = document.querySelector<HTMLElement>("[data-garden-index-toggle]");
    keyboardSelection.current = false;
  }, [film?.id]);
  const close = () => { restoreOnClose.current = focusWithin.current; onClose(); };
  const announcement = <p className="garden-sr-only" role="status" aria-atomic="true">{film ? `${film.title} selected. Film details are available.` : ""}</p>;
  if (!film) return announcement;
  const impact = film.personalImpact;
  const flower = flowerForFilm(film);
  const genres = [film.primaryGenre, ...film.secondaryGenres].join(" / ");
  const fields = [
    { label: "Runtime", value: `${film.runtimeMinutes} min` },
    { label: "Country", value: film.country.join(", ") },
    { label: "Source", value: film.sourceMaterial },
    film.originalLanguage.length ? { label: "Language", value: film.originalLanguage.join(", ") } : undefined,
    film.letterboxdRating !== undefined ? { label: "Letterboxd", value: film.letterboxdRating.toFixed(1) } : undefined,
    film.imdbRating !== undefined ? { label: "IMDb (archive estimate)", value: film.imdbRating.toFixed(1) } : undefined,
    film.imdbVotes !== undefined ? { label: "IMDb votes", value: film.imdbVotes.toLocaleString() } : undefined,
    film.metacriticScore !== undefined ? { label: "Metacritic", value: String(film.metacriticScore) } : undefined,
    { label: "Co-production", value: film.internationalCoproduction ? "International" : "No" },
    film.keyAccolade ? { label: "Accolade", value: film.keyAccolade, wide: true } : undefined,
    film.imdbId ? { label: "IMDb ID", value: film.imdbId } : undefined,
    film.tmdbId ? { label: "TMDB ID", value: String(film.tmdbId) } : undefined,
  ].filter((field): field is DetailField => Boolean(field));

  return (
    <>{announcement}<section ref={panelRef} className="film-panel" tabIndex={0} aria-labelledby={titleId} onFocusCapture={() => { focusWithin.current = true; }} onBlurCapture={event => { if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) focusWithin.current = false; }} onKeyDown={event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") keyboardSelection.current = true;
      if (event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); event.stopPropagation(); close(); }
    }}>
      <button type="button" className="icon-button close-button" onClick={close} aria-label="Close film details" title="Close details">
        <X size={17} aria-hidden="true" />
      </button>

      <header className="film-panel-heading">
        <FilmPoster key={`${film.id}:${film.posterUrl}`} film={film} />
        <div className="film-heading-copy">
          <p className="film-heading-meta">{film.year} <span aria-hidden="true">·</span> {film.runtimeMinutes} min</p>
          <h2 ref={headingRef} id={titleId} tabIndex={-1} className={film.title.length > 34 ? "is-long-title" : undefined}>{film.title}</h2>
          <p className="director">Directed by {film.director.join(", ")}</p>
          <p className="film-heading-genres">{genres}</p>
        </div>
      </header>

      <div className="film-scorecard">
        <div>
          <span>Personal rating</span>
          <strong>{film.personalRating.toFixed(1)}</strong>
          <small>/ 10</small>
        </div>
        <div>
          <span>Personal impact</span>
          <strong>{impact === undefined ? "—" : impact.toFixed(1)}</strong>
          <small>/ 10</small>
        </div>
      </div>

      <details className="film-more" key={film.id}>
        <summary>All film details</summary>
        <p className="film-mapping-summary">
          {familyGuide[flower.family].name} · {flower.palette.name}<br />
          {patternNames[flower.pattern]} · {flower.stemHeight.toFixed(2)} u stem<br />
          {film.imdbVotes?.toLocaleString() ?? "Unknown"} IMDb votes → {flower.headScale.toFixed(2)}× head
          {impact === undefined && " · neutral roots (impact not supplied)"}
        </p>
        <dl className="film-stats">
          {fields.map(({ label, value, wide }) => (
            <div key={label} className={wide ? "is-wide" : undefined}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </details>
      <a className="film-lab-link" href={`#/lab?film=${film.id}`}>Explore this flower’s data in the lab ↗</a>
    </section></>
  );
}
