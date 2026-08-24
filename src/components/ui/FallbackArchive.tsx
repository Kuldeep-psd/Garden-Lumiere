import type { Film } from "../../types/film";
import { impactValue } from "../../lib/mappings";

export function FallbackArchive({ films }: { films: Film[] }) {
  return (
    <main className="fallback-archive">
      <h1>Garden Lumière</h1>
      <p>Your browser could not start WebGL, so the garden is shown as an accessible archive.</p>
      <table>
        <thead>
          <tr>
            <th>Film</th>
            <th>Year</th>
            <th>Director</th>
            <th>Bloom</th>
            <th>Impact</th>
          </tr>
        </thead>
        <tbody>
          {films.map((film) => (
            <tr key={film.id}>
              <td>{film.title}</td>
              <td>{film.year}</td>
              <td>{film.director.join(", ")}</td>
              <td>{film.personalRating.toFixed(1)}</td>
              <td>{impactValue(film).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
