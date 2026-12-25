import { imdbSnapshotDate } from "../data/imdbVotes";
import type { Film } from "../types/film";
import type { PlantFamily } from "./mappings";
import { flowerForFilm, type FlowerTraits } from "./flowerMapping";
import type { RingSpec } from "./flowerForms";

export const familyGuide: Record<PlantFamily, { name: string; shape: string }> = {
  bloom: { name: "Bloom", shape: "Rounded petals: open, cupped or layered" },
  bell: { name: "Bell", shape: "Raised cups with fluted or nodding forms" },
  thorn: { name: "Thorn", shape: "Layered bloom with stem spines" },
  orchid: { name: "Orchid", shape: "Five petals and an extended lip" },
  lotus: { name: "Lotus", shape: "Broad, overlapping petal layers" },
  star: { name: "Star", shape: "Long, narrow radial petals" },
  iris: { name: "Iris", shape: "Three low petals, three upright" },
  wild: { name: "Wildflower", shape: "Branching clusters of small flowers" },
};

export const filmFields: { key: keyof Film; label: string; role: string; provenance: string }[] = [
  { key: "id", label: "Film ID", role: "Selects a curated palette and repeatable family form, inclination, foliage, petal detail, roots and placement.", provenance: "Archive identifier" },
  { key: "title", label: "Title", role: "Display label; the film ID selects its curated palette.", provenance: "Supplied sheet" },
  { key: "year", label: "Year", role: "Context only; no visual effect.", provenance: "Supplied sheet" },
  { key: "primaryGenre", label: "Primary genre", role: "Selects one of eight flower families.", provenance: "Supplied sheet" },
  { key: "secondaryGenres", label: "Secondary genres", role: "Restrained petal contours; fixed priority when several genres apply.", provenance: "Supplied sheet" },
  { key: "sourceMaterial", label: "Source material", role: "Sets a subtle petal vein motif, visible up close; never changes the family.", provenance: "Supplied sheet" },
  { key: "director", label: "Director", role: "Context only; no visual effect.", provenance: "Supplied sheet" },
  { key: "country", label: "Countries", role: "Context only; countries do not determine flower color.", provenance: "Supplied sheet" },
  { key: "originalLanguage", label: "Languages", role: "Context only; no visual effect.", provenance: "Deterministic assumption" },
  { key: "internationalCoproduction", label: "Co-production", role: "Context only; no visual effect.", provenance: "Supplied sheet" },
  { key: "runtimeMinutes", label: "Runtime (min)", role: "Only input to stem height: 0.51–3.40 scene units over 40–480 minutes, with more separation for common feature lengths and a compressed long tail.", provenance: "Supplied sheet" },
  { key: "letterboxdRating", label: "Letterboxd / 5", role: "Archive context only; no effect on the flower.", provenance: "Mixed: supplied or estimated; cell provenance unavailable" },
  { key: "imdbRating", label: "IMDb / 10", role: "Archive context only; no effect on the flower.", provenance: "Deterministic assumption; not a verified IMDb score" },
  { key: "imdbVotes", label: "IMDb votes", role: "Flower-head scale only: 0.60–1.13× (rounded) within each family, logarithmic over 1,000–2,000,000 votes. Missing counts use 0.86× (rounded).", provenance: `Verified IMDb dataset snapshot · ${imdbSnapshotDate}. Replaces the original generated estimate; not a live feed.` },
  { key: "metacriticScore", label: "Metacritic / 100", role: "Archive context only; no effect on the flower.", provenance: "Mixed: supplied or estimated; cell provenance unavailable" },
  { key: "keyAccolade", label: "Accolade", role: "Archive context only; no effect on the flower.", provenance: "Supplied sheet where present" },
  { key: "personalRating", label: "Personal rating / 10", role: "Sets the opening parameter from 0.46 to 0.90, which controls petal tilt; base petal dimensions and counts stay fixed. This is not a percentage of flower area.", provenance: "Supplied sheet" },
  { key: "personalImpact", label: "Personal impact / 10", role: "Root radius, count and opacity, plus golden sparkle count and intensity; visible on selection or in the lab Roots view.", provenance: "Supplied sheet; neutral roots at missing impact, never rating fallback" },
  { key: "imdbId", label: "IMDb ID", role: "Identifies the title matched to its audience count; no separate visual effect.", provenance: "Matched against the official IMDb title dataset" },
  { key: "tmdbId", label: "TMDB ID", role: "Optional context; no visual effect.", provenance: "Not populated in this archive" },
  { key: "posterUrl", label: "Poster URL", role: "Local poster artwork; no effect on the flower.", provenance: "Downloaded poster matched by verified IMDb ID; optimized WebP stored with the project" },
];

export const outputNotes: Record<keyof FlowerTraits, string> = {
  family: "Primary genre alone selects the family; unknown genres use Wildflower.",
  form: "Film ID selects a repeatable form within the genre family, inclination and foliage. Aesthetic identity, not a measured film attribute. The six reviewed specimens retain their classic forms. The archive shows a summary; the form details list every parameter and ring.",
  headScale: "0.88 × [0.68 + 0.60 × clamp((log10(max(1, votes)) − 3) / log10(2000), 0, 1)]. Uniform head dimensions, not area; family proportions remain intact. 1,000–2 million votes span 0.60–1.13× (rounded); missing/invalid counts use 0.86× (rounded).",
  popularitySupplied: "Whether a finite, non-negative vote count is present. Garden counts come from the dated IMDb snapshot; sandbox values are experiments.",
  particleCount: "round(54 + 40 × impact01) golden sparkles, selected/root view only: roughly one third above the highest petal, the rest around the stem and roots. Individual seeds persist as count changes.",
  particleOpacity: "Base intensity = 0.46 + 0.18 × impact01, with brighter crown sparkles and softer stem/root sparkles. Bright pinpoints fade into soft halos; reduced-motion preference freezes drift and twinkle.",
  palette: "Manually curated main / secondary / pollen colors for this film ID. The restored botanical palette retains 100 unique color triples. Artistic interpretation, not sampled color data.",
  pattern: "Source material sets a close-up vein motif in every family. It stays barely visible at overview distance and becomes slightly clearer on selection; Highlight veins is an inspection override. Related sources share motifs.",
  edge: "Secondary genres add a bounded contour modifier. Priority: Science Fiction, Horror, Fantasy, Thriller/Mystery, Romance/Comedy, soft default.",
  edgeReason: "The secondary-genre rule selected for these petals.",
  stemHeight: "x = clamp(runtime, 40, 480) − 40; height = 0.85 × [0.6 + 3.4 × (x² / (x² + 120²)) / (440² / (440² + 120²))]. Scene units. Smooth and strictly increasing within 40–480 minutes; values outside this range are clamped. 80 min → 0.82 u, 120 → 1.47 u, 160 → 2.06 u. No four-hour jump.",
  opening: "0.46 + 0.44 × clamp((personal rating − 1) / 9, 0, 1). Controls petal tilt, not a measured percentage of flower area. Ring tilt = min(1.12, rest tilt + (1 − opening) × 0.4 + signature × 0.012); small wildflower heads use 0.28 instead of 0.4. Orchid lip tilt = −0.15 + (1 − opening) × 0.35. Angles are radians. Spacing uses the same response.",
  rootRadius: "Maximum root radius = 0.68 + 1.62 × impact01. Individual roots reach 76–100% of it.",
  rootBranches: "round(4 + 7 × impact01) root lines. Roots retain their individual seeds when the count changes.",
  rootOpacity: "0.2 + 0.35 × impact01. Selected/root view only.",
  impactSupplied: "Whether a finite personal impact is present. impact01 = clamp((impact − 1) / 9, 0, 1). Missing or non-finite impact uses 0.5, independent of rating.",
  signature: "Twenty repeatable values from the film ID. Petal lengths vary by at most ±2.5%, with tiny rotation and surface offsets. The nineteenth value also selects one of four muted fern, olive, woodland or sage foliage tones; this is aesthetic identity, not a film statistic.",
};

export function displayValue(value: unknown): string {
  if (value === undefined || value === null || value === "") return "—";
  if (Array.isArray(value)) return value.length ? value.map(item => typeof item === "number" ? Number(item.toFixed(3)) : item).join(", ") : "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object" && "rings" in value) {
    const form = value as FlowerTraits["form"];
    return `${form.name} · ${form.rings.map(ring => ring.count).join(" + ")} petals/head · ${form.heads} head(s) · ${form.leafCount} leaves · ${(form.headTilt * 180 / Math.PI).toFixed(0)}° tilt`;
  }
  if (typeof value === "object" && "colors" in value && "name" in value) return `${value.name} · ${(value.colors as string[]).join(" / ")}`;
  if (typeof value === "object" && "getHexString" in value) return `#${(value as { getHexString: () => string }).getHexString()}`;
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : value.toFixed(3);
  return String(value);
}

export type FormDetailRow = { field: string; value: string; unit: string; meaning: string };

/** Raw geometry parameters, separate from the compact archive summary. */
export function formDetails(form: FlowerTraits["form"]): FormDetailRow[] {
  const fields: Record<Exclude<keyof FlowerTraits["form"], "rings">, [string, string]> = {
    name: ["—", "Repeatable form selected by film ID within the primary-genre family."],
    headTilt: ["radians", "Whole-head inclination about the x axis. Wildflower heads instead use fixed individual inclinations."],
    leafCount: ["count", "Leaves along the stem; excludes the five sepals underneath each head."],
    leafLength: ["scene units", "Base stem-leaf length; individual leaves use 82%, 91% or 100% of this value. Independent of head scale."],
    heads: ["count", "Number of small heads in Wildflower; other families render one head."],
    spread: ["scene units", "Wildflower side-head distance from the main stem, unaffected by head scale. Unused by other families."],
    lipScale: ["multiplier", "Orchid lip base length = 0.74 × this value, then head scale applies. Unused by other families."],
  };
  const ringFields: Record<keyof RingSpec, [string, string]> = {
    count: ["count", "Petals in this ring per head. The separate orchid lip is not included."],
    length: ["scene units", "Base petal length, before the ±2.5% identity variation and uniform head scale."],
    width: ["scene units", "Petal half-width parameter, before the contour envelope, optional scalloping and head scale."],
    restTilt: ["radians", "Base petal tilt before the opening response and small identity offset."],
    lift: ["scene units", "Ring elevation relative to its head origin, before head scale. Default: 0."],
    offset: ["radians", "Rotation of the ring around its head before individual identity offsets. Default: 0."],
    secondary: ["boolean", "Uses the secondary petal color and shifted detail seeds when true. Default: false. Wildflowers also blend the secondary color into petal bases."],
    curve: ["scene units", "Petal surface curvature parameter before head scale. Default: 0.07 for Wildflower, 0.095 otherwise."],
    tipDrop: ["scene units", "Downward tip displacement before tilt and head scale. Default: 0."],
  };
  const rows = Object.entries(fields).map(([field, [unit, meaning]]) => ({ field, value: String(form[field as keyof typeof fields]), unit, meaning }));
  rows.splice(1, 0, { field: "rings", value: String(form.rings.length), unit: "count", meaning: "Ordered petal rings. Wildflower repeats its first ring on each small head." });
  form.rings.forEach((ring, index) => {
    for (const [key, [unit, meaning]] of Object.entries(ringFields)) {
      const value = ring[key as keyof RingSpec];
      rows.push({ field: `rings[${index}].${key}`, value: value === undefined ? "Not set" : String(value), unit, meaning });
    }
  });
  return rows;
}

export function specimenMeasures(film: Film, visuals = flowerForFilm(film)) {
  const rings = visuals.form.rings;
  const petalCount = visuals.family === "wild" ? visuals.form.heads * rings[0].count : rings.reduce((sum, ring) => sum + ring.count, 0) + (visuals.family === "orchid" ? 1 : 0);
  const petalsLabel = visuals.family === "wild" ? `${visuals.form.heads} flowers · ${rings[0].count} petals each` : visuals.family === "orchid" ? "5 petals + 1 lip" : rings.map(ring => ring.count).join(" + ") + " petals";
  return { leaves: visuals.form.leafCount, petalCount, petalsLabel, stemHeight: visuals.stemHeight };
}
