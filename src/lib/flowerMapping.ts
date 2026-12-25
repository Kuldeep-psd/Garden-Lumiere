import type { Film } from "../types/film";
import { genreFamilies, type PlantFamily } from "./mappings";
import { clamp, lerp, normalize, seededRandom } from "./random";
import { flowerPalettes, type FlowerPalette } from "./flowerPalettes";
import { formForFilm, type FlowerForm } from "./flowerForms";
export { flowerPalettes, type FlowerPalette } from "./flowerPalettes";
export type VeinPattern = "branching" | "parallel" | "panels" | "arcs" | "echo" | "braided" | "plain";
export type PetalEdge = "soft" | "tapered" | "angular" | "curled" | "scalloped";

export const sourcePatterns: Record<Film["sourceMaterial"], VeinPattern> = {
  "Original Screenplay": "branching", Novel: "parallel", Novella: "parallel", Play: "arcs", Manga: "panels", "Graphic Novel": "panels", Memoir: "braided", Autobiography: "braided", Biography: "braided", "True Story": "braided", Remake: "echo", "Short Film": "echo", Documentary: "braided", Other: "plain",
};
export const patternNames: Record<VeinPattern, string> = { branching: "Branching veins", parallel: "Parallel veins", panels: "Angular panels", arcs: "Repeating arcs", echo: "Echoed veins", braided: "Braided veins", plain: "Unmarked petals" };

export type FlowerTraits = {
  family: PlantFamily;
  form: FlowerForm;
  headScale: number;
  popularitySupplied: boolean;
  palette: FlowerPalette;
  pattern: VeinPattern;
  edge: PetalEdge;
  edgeReason: string;
  stemHeight: number;
  opening: number;
  rootRadius: number;
  rootBranches: number;
  rootOpacity: number;
  particleCount: number;
  particleOpacity: number;
  impactSupplied: boolean;
  signature: number[];
};

/** Logarithmic diameter scale: a small audience still gets a complete flower. */
export function headScaleForVotes(votes: number | undefined) {
  const audienceScale = typeof votes !== "number" || !Number.isFinite(votes) || votes < 0
    ? .98
    : .68 + .6 * normalize(Math.log10(Math.max(1, votes)), 3, Math.log10(2_000_000));
  // Smaller individual blooms, with exactly the same relative audience variation.
  return .88 * audienceScale;
}

/** Spread typical feature lengths; compress the sparse long tail smoothly. */
export function stemHeightForRuntime(runtime: number) {
  const minutes = clamp(runtime, 40, 480) - 40;
  const growth = minutes * minutes / (minutes * minutes + 120 * 120);
  const maximumGrowth = 440 * 440 / (440 * 440 + 120 * 120);
  return .85 * (.6 + 3.4 * growth / maximumGrowth);
}

// The priority is fixed so reordering or duplicating genre labels never changes the result.
export function edgeForGenres(genres: string[]): { edge: PetalEdge; edgeReason: string } {
  if (genres.includes("Science Fiction")) return { edge: "angular", edgeReason: "Science Fiction → angular tips" };
  if (genres.includes("Horror")) return { edge: "tapered", edgeReason: "Horror → tapered edges" };
  if (genres.includes("Fantasy")) return { edge: "curled", edgeReason: "Fantasy → curled edges" };
  if (genres.includes("Thriller") || genres.includes("Mystery")) return { edge: "tapered", edgeReason: "Thriller / Mystery → tapered edges" };
  if (genres.includes("Romance") || genres.includes("Comedy")) return { edge: "scalloped", edgeReason: "Romance / Comedy → scalloped edges" };
  return { edge: "soft", edgeReason: genres.includes("Drama") ? "Drama → soft folds" : "Soft folds · default contour" };
}

export function flowerForFilm(film: Film): FlowerTraits {
  const palette = flowerPalettes[film.id];
  if (!palette) throw new Error(`No curated flower palette for ${film.id}`);
  if (!Number.isFinite(film.runtimeMinutes) || !Number.isFinite(film.personalRating)) throw new Error(`Runtime and rating must be finite for ${film.id}`);
  const impactSupplied = typeof film.personalImpact === "number" && Number.isFinite(film.personalImpact);
  const impact = impactSupplied ? normalize(film.personalImpact!, 1, 10) : 0.5;
  return {
    family: genreFamilies[film.primaryGenre] ?? "wild",
    form: formForFilm(film.id, genreFamilies[film.primaryGenre] ?? "wild"),
    headScale: headScaleForVotes(film.imdbVotes),
    popularitySupplied: typeof film.imdbVotes === "number" && Number.isFinite(film.imdbVotes) && film.imdbVotes >= 0,
    palette,
    pattern: sourcePatterns[film.sourceMaterial],
    ...edgeForGenres(film.secondaryGenres),
    stemHeight: stemHeightForRuntime(film.runtimeMinutes),
    opening: lerp(0.46, 0.9, normalize(film.personalRating, 1, 10)),
    rootRadius: lerp(0.68, 2.3, impact),
    rootBranches: Math.round(lerp(4, 11, impact)),
    rootOpacity: lerp(0.2, 0.55, impact),
    particleCount: Math.round(lerp(54, 94, impact)),
    particleOpacity: lerp(.46, .64, impact),
    impactSupplied,
    signature: Array.from({ length: 20 }, (_, index) => clamp(seededRandom(`${film.id}:study-v1:petal:${index}`)() * 2 - 1, -1, 1)),
  };
}
