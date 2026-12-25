import { useId, useMemo, useRef, useState } from "react";
import type { Film } from "../../types/film";

const searchable = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
const score = (value: number | undefined) => typeof value === "number" && Number.isFinite(value) ? `${value.toFixed(1)} / 10` : "Not supplied";

export function FallbackArchive({ films }: { films: Film[] }) {
  const searchId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const term = searchable(query);
    return films.filter(film => searchable([film.title, film.year, ...film.director, film.primaryGenre, ...film.secondaryGenres, ...film.country].join(" ")).includes(term));
  }, [films, query]);

  return (
    <main className="fallback-archive" aria-labelledby="fallback-title">
      <header className="fallback-heading">
        <p className="eyebrow">Garden Lumière / Film archive</p>
        <h1 id="fallback-title">Explore the films.</h1>
        <p>The 3D garden could not load in this browser. You can still browse every film and explore its data and mappings in the Flower lab.</p>
      </header>
      <div className="fallback-toolbar">
        <label htmlFor={searchId}>Search the archive<input ref={searchRef} id={searchId} type="search" value={query} placeholder="Film, director, genre, country or year" onChange={event => setQuery(event.target.value)} aria-controls="fallback-results" /></label>
        {query && <button type="button" onClick={() => { setQuery(""); searchRef.current?.focus(); }}>Clear search</button>}
        <p role="status" aria-live="polite" aria-atomic="true">{filtered.length} of {films.length} films</p>
      </div>
      <div className="fallback-table-scroll" tabIndex={0} role="region" aria-label="Film archive table; scroll horizontally for more columns">
      <table id="fallback-results">
        <caption>Select a film title to open its data and flower mappings in the Lab.</caption>
        <thead>
          <tr>
            <th scope="col">Film / open in Lab</th>
            <th scope="col">Year</th>
            <th scope="col">Director</th>
            <th scope="col">Primary genre</th>
            <th scope="col">Personal rating</th>
            <th scope="col">Personal impact</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((film) => (
            <tr key={film.id}>
              <th scope="row"><a href={`#/lab?film=${encodeURIComponent(film.id)}`}>{film.title}</a></th>
              <td>{film.year}</td>
              <td>{film.director.join(", ") || "Not supplied"}</td>
              <td>{film.primaryGenre || "Not supplied"}</td>
              <td>{score(film.personalRating)}</td>
              <td>{score(film.personalImpact)}</td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={6} className="fallback-empty">{films.length ? `No films match “${query}”. Try another title, director, genre, country or year.` : "No films are available in this archive."}</td></tr>}
        </tbody>
      </table>
      </div>
    </main>
  );
}
