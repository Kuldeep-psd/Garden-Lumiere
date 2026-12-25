// Historical rendering values are retained for the before/after comparison only.
// Production flowers use flowerMapping.ts. Genre families and garden placement are shared.
import { Color, Vector3 } from "three";
import type { Film } from "../types/film";
import { clamp, lerp, normalize, seededRandom } from "./random";

export type PlantFamily =
  | "bloom"
  | "bell"
  | "thorn"
  | "orchid"
  | "lotus"
  | "star"
  | "iris"
  | "wild";

export type PlantVisuals = {
  family: PlantFamily;
  accent: Color;
  secondary: Color;
  foliage: Color;
  center: Color;
  height: number;
  scale: number;
  openness: number;
  branchCount: number;
  petalCount: number;
  petalLength: number;
  petalWidth: number;
  leafDensity: number;
  thorniness: number;
  symmetry: number;
  glow: number;
  motion: number;
  rootLength: number;
  rootSpread: number;
  rootBranches: number;
  residue: number;
  polish: number;
  awardHalo: boolean;
  hybrid: boolean;
  roughness: number;
};

export const genreFamilies: Record<string, PlantFamily> = {
  Horror: "thorn",
  Romance: "orchid",
  Drama: "bloom",
  "Science Fiction": "star",
  Animation: "bell",
  Crime: "iris",
  Thriller: "iris",
  Mystery: "iris",
  Comedy: "bell",
  Fantasy: "lotus",
  Documentary: "wild",
  Docufiction: "wild",
  Action: "thorn",
  Biography: "bloom",
  History: "bloom",
  Western: "wild",
};

export const dramaticSourceFamilies: Partial<Record<Film["sourceMaterial"], PlantFamily>> = {
  Novel: "lotus",
  Novella: "lotus",
  Play: "iris",
  Manga: "star",
  "Graphic Novel": "star",
  Memoir: "wild",
  Autobiography: "wild",
  Biography: "wild",
  "True Story": "orchid",
  Remake: "orchid",
  "Short Film": "bell",
  Documentary: "wild",
};

export const countryPalettes: Record<string, [string, string, string]> = {
  USA: ["#68c7ff", "#ff4f72", "#20523d"],
  France: ["#ff4775", "#3edbb1", "#23523d"],
  Japan: ["#ff82b5", "#39d9c0", "#20503e"],
  India: ["#ff9e2f", "#d0e838", "#385b27"],
  "South Korea": ["#54c9ff", "#e44f94", "#214f5b"],
  UK: ["#91bfff", "#a77af0", "#2c5045"],
  Ireland: ["#58df91", "#ffd166", "#20563a"],
  Germany: ["#d6c66d", "#f05f55", "#3d542e"],
  Australia: ["#ff9d56", "#4bd8bd", "#42572b"],
  Mexico: ["#f55f38", "#8be23f", "#365329"],
  Thailand: ["#f0ce3e", "#35d5be", "#315735"],
  Nepal: ["#a9d78a", "#f46459", "#2d5839"],
  Denmark: ["#79d4d1", "#f55171", "#295544"],
  China: ["#f04e49", "#40d7c4", "#3d512c"],
  Italy: ["#f1c653", "#42ce8e", "#35572f"],
  Iran: ["#69d5a8", "#ed814b", "#2b553c"],
  "Hong Kong": ["#1bdfca", "#ec315f", "#235348"],
  Colombia: ["#efd02d", "#3edc96", "#3c5728"],
  Hungary: ["#9bce8d", "#7eb34f", "#335337"],
  Austria: ["#d8bd90", "#ed4f70", "#34513a"],
  Sweden: ["#76cced", "#efd13d", "#27534a"],
};

export function impactValue(film: Film) {
  return film.personalImpact ?? film.personalRating;
}

export function visualForFilm(film: Film): PlantVisuals {
  const rand = seededRandom(film.id);
  const rating = normalize(film.personalRating, 1, 10);
  const impact = normalize(impactValue(film), 1, 10);
  const runtimeFactor = normalize(Math.min(film.runtimeMinutes, 240), 70, 240);
  const publicScores = [
    film.letterboxdRating ? normalize(film.letterboxdRating, 1, 5) : undefined,
    film.imdbRating ? normalize(film.imdbRating, 1, 10) : undefined,
    film.metacriticScore ? normalize(film.metacriticScore, 1, 100) : undefined,
  ].filter((score): score is number => typeof score === "number");
  const publicRefinement = publicScores.length
    ? publicScores.reduce((sum, score) => sum + score, 0) / publicScores.length
    : 0.58 + rand() * 0.12;
  const family =
    film.primaryGenre === "Drama"
      ? dramaticSourceFamilies[film.sourceMaterial] ?? "bloom"
      : genreFamilies[film.primaryGenre] ?? "wild";
  const palette = countryPalettes[film.country[0] ?? ""] ?? ["#43dfc5", "#ff4f76", "#24553d"];
  const accent = new Color(palette[0]).lerp(new Color("#fff3d5"), rand() * 0.035);
  const secondary = new Color(palette[1]).lerp(new Color("#ffb35c"), rand() * 0.025);
  const foliage = new Color(palette[2]).lerp(new Color("#58bf6d"), 0.08 + rating * 0.1);
  const center = new Color("#ffd351").lerp(accent, 0.14 + impact * 0.14);

  if (film.title === "The Lighthouse") {
    accent.set("#dce5e7");
    secondary.set("#50656b");
    foliage.set("#344f49");
  }

  return {
    family,
    accent,
    secondary,
    foliage,
    center,
    height: clamp(lerp(0.82, 2.15, runtimeFactor) + rating * 0.42 + (film.runtimeMinutes > 240 ? 0.72 : 0), 0.86, 3.3),
    scale: lerp(0.58, 0.98, rating) * lerp(0.94, 1.08, rand()),
    openness: lerp(0.16, 1, rating),
    branchCount: Math.round(lerp(1, 6, rating * 0.55 + impact * 0.25 + publicRefinement * 0.2)),
    petalCount: Math.round(lerp(6, 16, rating * 0.72 + publicRefinement * 0.28)),
    petalLength: lerp(0.3, 0.67, rating) * lerp(0.9, 1.16, rand()),
    petalWidth: lerp(0.1, 0.22, publicRefinement) * lerp(0.9, 1.14, rand()),
    leafDensity: lerp(0.16, 0.82, rating * 0.7 + impact * 0.3),
    thorniness: family === "thorn" ? lerp(0.25, 0.95, 1 - rating * 0.25 + impact * 0.18) : rand() * 0.18,
    symmetry: lerp(0.32, 0.96, publicRefinement),
    glow: lerp(0.14, 1.2, rating) + impact * 0.5,
    motion: lerp(0.05, 0.42, impact) * (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.22 : 1),
    rootLength: lerp(0.6, 4.9, impact),
    rootSpread: lerp(0.55, 3.7, impact),
    rootBranches: Math.round(lerp(3, 12, impact)),
    residue: lerp(0.08, 1, impact),
    polish: publicRefinement,
    awardHalo: Boolean(film.keyAccolade),
    hybrid: film.internationalCoproduction,
    roughness: clamp(1 - publicRefinement + rand() * 0.16, 0.1, 0.9),
  };
}

export type PlantPlacement = {
  position: Vector3;
  rotation: number;
  cluster: string;
  pathIndex: number;
};

export function placementForFilm(film: Film, index: number, total = 100): PlantPlacement {
  const rand = seededRandom(`${film.id}-layout`);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const progress = Math.sqrt((index + 1.8) / Math.max(total, 1));
  const angle = index * goldenAngle + (rand() - 0.5) * 0.38;
  const radius = 1.05 + progress * 11.4 + (rand() - 0.5) * 0.7;
  const x = Math.cos(angle) * radius * 1.08 + Math.sin(angle * 2.6) * 0.34 + 1.25;
  const z = Math.sin(angle) * radius * 0.72 + Math.cos(angle * 1.7) * 0.28 - 0.8;
  return {
    position: new Vector3(x, 0, z),
    rotation: -angle + Math.PI * 0.5 + (rand() - 0.5) * 0.46,
    cluster: film.primaryGenre,
    pathIndex: index,
  };
}
