# Garden Lumière

A moonlit cinematic garden where all 100 films become individual procedural flowers, with a separate lab for understanding the data transformation.

## Run

```bash
npm install
npm run dev
```

The project uses React, TypeScript, Vite, React Three Fiber and Three.js. `npm run build` produces the deployable static application in `dist/`.

## Explore

- **Garden (`#/garden`)**: drag to orbit, scroll to zoom, choose a flower or title to focus it, and use the arrow keys to move between films. Selected roots and golden sparkles above and around the bloom show personal impact. Escape leaves focus. The fixed-size detail panel shows the selected film's local poster, title and ratings, with an expandable metadata section and a direct link to its flower in the lab. Posters load only when their film is selected.
- **Flower lab (`#/lab`)**: choose any of the 100 films, then change primary genre, secondary genre, source material, IMDb votes, rating, runtime or impact. Whole, Petals and Roots views use the same geometry as the garden. Natural veins stay barely visible; selecting a flower or movie gently increases their opacity. Highlight veins makes the source motif easier to inspect. Experiments never overwrite the archive.
- **Data**: an expandable exact-form table exposes every form and ring parameter with stored/sandbox values, units and meanings. The lab includes diagrams for all eight families and seven source motifs, an input/output inspector, searchable tables of all 100 records, all 21 input fields and 17 generated traits, and data-provenance dictionaries. These tables work without WebGL.
- **Design comparison (`#/lab/studies`)**: the original six examples compare the previous design with the current production flowers. This page is historical comparison; the new system is already applied to the full garden.
- **Sound**: use the sound button to mute or resume the ambient recording.

## Current visual mappings

| Data | Visible effect |
| --- | --- |
| Primary genre | One of eight flower families; source never overrides the family |
| Film identity | An individually curated main/secondary/highlight palette; a repeatable form within the genre family, tilt and foliage |
| Secondary genres | Bounded angular, tapered, curled, scalloped or soft petal contours |
| Source material | Subtle branching, parallel, panel-like, arced, echoed, braided or unmarked petal veins; barely visible normally, slightly clearer on selection |
| IMDb votes | Flower-head dimensions: `0.88 × [0.68 + 0.60 × clamp((log10(max(1, votes)) − 3) / log10(2000), 0, 1)]`; neutral 0.8624× when missing |
| Runtime | Stem height: `x = clamp(minutes, 40, 480) − 40; height = 0.85 × [0.6 + 3.4 × (x² / (x² + 120²)) / (440² / (440² + 120²))]` |
| Personal rating | Petal opening: `0.46 + 0.44 × clamp((rating − 1) / 9, 0, 1)` |
| Personal impact | Root radius, count and opacity, plus 54–94 golden sparkles above the petals and around the selected stem and roots; missing impact uses a neutral midpoint |
| Country, public scores, accolades and other metadata | Archive context; no effect on the flower |

Film identity deterministically chooses coherent profiles: open, cupped and layered blooms, spurred rosettes, nodding cups and branching sprays. IMDb votes alone set head scale from 0.5984–1.1264× within each family, with fixed bounds at 1,000 and 2 million votes. Every head is 12% smaller than the preceding calibration, preserving all relative audience-size differences and runtime stem heights. The six reviewed flowers retain their classic silhouettes; their sizes now follow the same audience rule. Four to seven leaves vary in length and inclination. Small sepals and visible golden stamens give every flower a readable center. Five or eight evenly spaced stamens have thicker filaments and softly luminous pollen tips; a small receptacle connects each center to its flower. The deepest inner cups are gentler, so they retain their family character while revealing the center. Wildflowers have three to six heads, with the secondary color at the petal bases. Counts and proportions stay fixed when rating changes. These identity variations are aesthetic choices, not measured film attributes. Higher ratings open flowers without enlarging stems or roots. Opening is a tilt parameter, not measured flower surface area. Every film has a distinct palette triplet and stable signature; perceptual resemblance within a family is intentional.


Runtime uses a smooth curve with more separation for common feature lengths and a compressed long tail; heights span 0.51–3.40 u. Rating opens the petals with a restrained tilt response, and the same calculation is used by the spacing bounds. Planting follows loose soil-bed drifts with two protected clearings; deterministic footprint relaxation maintains approximately 0.06–0.12 u clearances between blooms, including their fully open shapes. Arrangement, garden lighting and sway are atmosphere rather than additional data encodings.

## Architecture

- `src/data/films.ts`: preserves `archiveFilms` verbatim and exports effective `films` with the verified IMDb count, ID snapshot and local `posterUrl`. Lab experiments modify neither.
- `src/data/imdbVotes.json`: 100 IMDb title IDs and official dataset vote counts, with retrieval date and matched title/year for audit.
- `public/posters/`: 100 locally stored WebP posters, matched to those IMDb IDs and capped at 480 x 720 without stretching or cropping. No API key or runtime lookup is needed.
- `docs/reviews/2026-09-09-poster-provenance.json`: source links, matched film IDs, image dimensions and file hashes for the poster collection.
- `src/lib/flowerMapping.ts`: canonical production mapping and isolated data channels.
- `src/lib/flowerForms.ts`: coherent family profiles, bounded identity variation and natural vein fade.
- `src/lib/flowerPalettes.ts`: all 100 curated palettes, descriptions and optional artwork references.
- `src/components/plants/flowerGeometry.ts`: shared procedural surfaces and vein geometry, merged into one surface draw and a subtle vein draw per plant. Distant vein detail fades out.
- `src/components/plants/flowerMaterial.ts`: per-vertex anatomical roughness and emission preserve the luminous-petal/dark-foliage hierarchy within the single merged surface draw. Material response is atmosphere, not a data encoding.
- `src/components/plants/StudyPlant.tsx`: shared garden/lab renderer; selected roots stay on the ground; a golden sparkle cloud follows the canopy, with one third above the petals and the rest around the stem and roots. Reduced-motion preference stops sway, particle drift and twinkle.
- `src/components/plants/FilmPlant.tsx`: garden placement, selection and pointer interactions.
- `src/lib/gardenFocus.ts`: chooses a higher, clearer selection angle around nearby blooms without moving plants.
- `src/lib/mappingGuide.ts`: current field dictionary, output explanations and geometry counts.
- `src/lib/mappings.ts`: shared genre family/placement definitions plus historical visual values for the old-version comparison. `LegacyFilmPlant.tsx` and `legacyMappingGuide.ts` preserve that historical implementation.

## Data provenance

The supplied sheet is the source for title, year, genres, source material, supplied Letterboxd and Metacritic values, accolade, co-production flag, country, director, runtime, personal rating and personal impact. Originally, languages, IMDb ratings and votes, and missing public scores were filled with deterministic assumptions. The archive does not retain cell-level provenance for mixed supplied/estimated public scores. These scores are not a live or verified ratings feed and do not influence the new flowers. The new vote snapshot replaces generated vote counts with official IMDb `title.ratings.tsv.gz` values, matched through `title.basics`, `title.crew` and `name.basics`. The snapshot records matched IMDb release year separately where it differs from the supplied archive year. IMDb IDs identify these matches; TMDB IDs remain absent. All 100 records now include `posterUrl`, pointing to local poster artwork matched by IMDb ID. Source links are recorded in the poster provenance file; artwork belongs to its respective rights holders. Posters are context only and do not change flower mappings. Missing counts use a neutral head scale, never the original estimates. Data source: [IMDb datasets](https://datasets.imdbws.com/), [dataset documentation](https://www.imdb.com/interfaces/). Information courtesy of IMDb; used for this personal, non-commercial garden.

## Audio


## Validation

- `npm run build`: TypeScript and production build.
- `npm run check:ux`: welcome and route navigation, fallback archive search and film links, one shared sound control, garden index keyboard behavior and modal focus handling.
- `node scripts/check-posters.mjs`: all 100 local posters, matched IMDb IDs, file integrity, source records and unchanged movie data and flower mappings.
- `node scripts/check-mappings.mjs`: all 100 palettes, field coverage, eight-family counts, determinism, isolated inputs, continuous runtime, geometry and visible secondary colors, rating endpoints, finite merged buffers and immutable archive.
- `node scripts/check-audience-layout.mjs`: verifies all snapshot records, preserved archive fields, deterministic planting, terrain bounds, clearings and bloom clearance at actual and maximum sizes.
- `node scripts/check-studies.mjs`: six comparison examples and their independent controls.
- `node scripts/check-legacy-mappings.mjs`: historical baseline retained for comparison.
- `node scripts/check-audio.cjs`: playback intent, fades, error handling and codec fallback.

## Flower Lab production checks

Run `npm run check:lab`, `npm run check:ux` and `npm run build` before release. The Lab checks cover all 100 records, mapping independence and categorical rules, complete field/form coverage, legacy comparisons, 1,584 camera fits, keyboard camera controls, WebGL2 detection, page-failure recovery and study navigation/slider semantics. The UX checks cover the single-action welcome, route navigation, searchable fallback archive, shared sound control, garden index interactions and modal focus handling.

The Lab supports keyboard orbit/zoom (arrows, +/−, Home), pointer/touch controls, visible change labels, and focused section navigation. Compact layouts keep the specimen in normal page flow so controls remain reachable. Whole/Petals previews render on demand; offscreen previews stop rendering, and Roots respects live reduced-motion preferences. WebGL2 or renderer failures leave the tables available, with retry controls for recoverable renderer failures.

See [the September 9 production review](docs/reviews/2026-09-09-flower-lab-production.md) for fixes, validation scope and remaining data/environment limitations. Deploy `dist/` as a static site; the dev and preview servers are local development tools.
