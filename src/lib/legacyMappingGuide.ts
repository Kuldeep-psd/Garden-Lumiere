import type { Film } from "../types/film";
import { impactValue, type PlantFamily, type PlantVisuals, visualForFilm } from "./mappings";
import { renderSettings } from "./performance";

export const familyGuide: Record<PlantFamily, { name: string; shape: string }> = {
  bloom: { name: "Bloom", shape: "Two rings of rounded petals" },
  bell: { name: "Bell", shape: "Raised outer ring, five inner petals" },
  thorn: { name: "Thorn", shape: "Layered bloom with stem spines" },
  orchid: { name: "Orchid", shape: "Five petals and an extended lip" },
  lotus: { name: "Lotus", shape: "Broad, overlapping petal layers" },
  star: { name: "Star", shape: "Long, narrow radial petals" },
  iris: { name: "Iris", shape: "Three low petals, three upright" },
  wild: { name: "Wildflower", shape: "Branching clusters of small flowers" },
};

export const filmFields: { key: keyof Film; label: string; role: string; provenance: string }[] = [
  { key: "id", label: "Film ID", role: "Seeds repeatable variation, roots and garden placement.", provenance: "Archive identifier" },
  { key: "title", label: "Title", role: "Label; The Lighthouse also has a fixed palette override.", provenance: "Supplied sheet" },
  { key: "year", label: "Year", role: "Context only; no visual effect.", provenance: "Supplied sheet" },
  { key: "primaryGenre", label: "Primary genre", role: "Selects one of eight flower families.", provenance: "Supplied sheet" },
  { key: "secondaryGenres", label: "Secondary genres", role: "Context only; no visual effect.", provenance: "Supplied sheet" },
  { key: "sourceMaterial", label: "Source material", role: "Changes the family only for primary genre Drama.", provenance: "Supplied sheet" },
  { key: "director", label: "Director", role: "Context only; no visual effect.", provenance: "Supplied sheet" },
  { key: "country", label: "Countries", role: "The first listed country sets the palette.", provenance: "Supplied sheet" },
  { key: "originalLanguage", label: "Languages", role: "Context only; no visual effect.", provenance: "Deterministic assumption" },
  { key: "internationalCoproduction", label: "Co-production", role: "Sets a hybrid flag; the renderer does not use it.", provenance: "Supplied sheet" },
  { key: "runtimeMinutes", label: "Runtime (min)", role: "Sets stem height together with personal rating.", provenance: "Supplied sheet" },
  { key: "letterboxdRating", label: "Letterboxd / 5", role: "One equally weighted input to public refinement.", provenance: "Mixed: supplied or estimated; cell provenance unavailable" },
  { key: "imdbRating", label: "IMDb / 10", role: "One equally weighted input to public refinement.", provenance: "Deterministic assumption; not a verified IMDb score" },
  { key: "imdbVotes", label: "IMDb votes", role: "Context only; no visual effect or weighting.", provenance: "Deterministic assumption" },
  { key: "metacriticScore", label: "Metacritic / 100", role: "One equally weighted input to public refinement.", provenance: "Mixed: supplied or estimated; cell provenance unavailable" },
  { key: "keyAccolade", label: "Accolade", role: "Any non-empty value makes the flower core gold.", provenance: "Supplied sheet where present" },
  { key: "personalRating", label: "Personal rating / 10", role: "Size, petal length, foliage, core glow and some family details.", provenance: "Supplied sheet" },
  { key: "personalImpact", label: "Personal impact / 10", role: "Root extent, particles, sway speed, foliage and core glow.", provenance: "Supplied sheet; falls back to personal rating if missing" },
  { key: "imdbId", label: "IMDb ID", role: "Optional context; no visual effect.", provenance: "Not populated in this archive" },
  { key: "tmdbId", label: "TMDB ID", role: "Optional context; no visual effect.", provenance: "Not populated in this archive" },
  { key: "posterUrl", label: "Poster URL", role: "Optional context; no visual effect.", provenance: "Not populated in this archive" },
];

export const outputNotes: Record<keyof PlantVisuals, string> = {
  family: "Genre; Drama may use a source-material override.",
  accent: "First country, with a small seeded tint; Lighthouse override.",
  secondary: "First country, with a small seeded tint; Lighthouse override.",
  foliage: "Country and rating; Lighthouse override.",
  center: "Country accent mixed with gold using impact, before the Lighthouse palette override. Accolades override the rendered core to #ffd45c.",
  height: "Local stem height, before overall scale. Runtime + rating.",
  scale: "Overall size, including roots. Rating + seeded variation.",
  openness: "Affects bloom petal tilt and non-compact core size; not all families.",
  branchCount: "Base count; detail-adjusted, used only by thorn and wild families.",
  petalCount: "Base count; detail and family rules change rendered petal counts.",
  petalLength: "Base length; rating + seeded variation, then family multipliers.",
  petalWidth: "Base width; refinement + seeded variation, then family multipliers.",
  leafDensity: "Rating + impact; converted to a detail-adjusted count, minimum four.",
  thorniness: "Controls spine dimensions in the thorn family only.",
  symmetry: "Calculated from refinement but currently not rendered.",
  glow: "Rating + impact; affects core emission, not all petal emission.",
  motion: "Impact controls sway speed. Reduced-motion preference multiplies it by 0.22.",
  rootLength: "Local root extent before seeded variation and overall scale.",
  rootSpread: "Width of the ground particle field; not the root lines.",
  rootBranches: "Number of root lines; impact, visible in focus/root view.",
  residue: "Root-line opacity, particle count and ground-particle speed; impact. Spread uses rootSpread separately.",
  polish: "Mean of normalized public scores; affects stem thickness and several dimensions.",
  awardHalo: "Despite the internal name, this turns the core gold; there is no halo mesh.",
  hybrid: "Calculated from co-production but currently not rendered.",
  roughness: "Refinement + seeded variation; applied to the bloom family's outer petals only.",
};

export function displayValue(value: unknown): string {
  if (value === undefined || value === null || value === "") return "—";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object" && "getHexString" in value) return `#${(value as { getHexString: () => string }).getHexString()}`;
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : value.toFixed(3);
  return String(value);
}

export function specimenMeasures(film: Film, visuals = visualForFilm(film)) {
  const detail = renderSettings.detail;
  const petals = Math.max(5, Math.round(visuals.petalCount * (0.78 + detail * 0.3)));
  const branches = Math.max(1, Math.round(visuals.branchCount * (0.72 + detail * 0.32)));
  const leaves = Math.max(4, Math.round(visuals.leafDensity * 10 * (0.72 + detail * 0.3)));
  let petalsLabel: string;
  switch (visuals.family) {
    case "iris": petalsLabel = "3 + 3 petals"; break;
    case "orchid": petalsLabel = "5 petals + 1 lip"; break;
    case "bell": petalsLabel = `${Math.max(6, Math.round(petals * 0.72))} + 5 petals`; break;
    case "lotus": petalsLabel = `${petals} + ${Math.max(7, Math.round(petals * 0.72))} petals`; break;
    case "star": petalsLabel = `${Math.max(7, petals)} + ${Math.max(6, Math.round(petals * 0.64))} petals`; break;
    case "thorn": petalsLabel = `${Math.max(7, petals)} + ${Math.max(6, Math.round(petals * 0.74))} petals`; break;
    case "wild": petalsLabel = `${Math.max(3, Math.round(branches * (0.72 + detail * 0.28) + 1))} flowers · 5–6 petals each`; break;
    default: petalsLabel = `${petals} + ${Math.max(5, Math.round(petals * 0.72))} petals`;
  }
  return { leaves, petalsLabel, stemHeight: visuals.height * visuals.scale, impact: impactValue(film) };
}
