# Garden Lumière

A hundred films I've watched, each grown into its own flower in a moonlit 3D garden.

**[Enter the garden](https://garden-lumiere.vercel.app)**, or read [how it was designed](https://www.kuldes.com/project/garden-lumiere).

![A dark garden under a yellow moon, with a hundred flowers of different shapes, colours and heights](docs/images/garden.webp)

| *Before Sunrise* | *Blade Runner 2049* | *Pulp Fiction* | *The Wailing* |
| --- | --- | --- | --- |
| ![A wide pink and lilac orchid](docs/images/orchid.webp) | ![A star-shaped flower with narrow apricot petals](docs/images/star.webp) | ![An iris with yellow lower petals and red upright ones](docs/images/iris.webp) | ![A layered pink and ivory flower with thorns on its stem](docs/images/thorn.webp) |
| Romance: orchid | Science fiction: star | Crime: iris | Horror: thorn |

## What a flower tells you

| In the film | In the flower |
| --- | --- |
| Main genre | Which of eight flower families it belongs to |
| Other genres | The shape of the petal edges |
| What it was adapted from | The pattern of veins on the petals |
| How many people rated it on IMDb | The size of the flower head |
| Length | The height of the stem |
| My rating | How far the petals open |
| How much it affected me | The roots, and the gold sparks around the flower |

Colours are chosen by hand for each film. Everything else about it, such as country, director and public scores, is there to read but doesn't change the flower.

In the [Flower Lab](https://garden-lumiere.vercel.app/#/lab) you can change any of these and watch the flower respond. [How a film becomes a flower](docs/how-flowers-work.md) has the exact formulas.

![The Flower Lab, with a flower on the left and menus for its genre and source on the right](docs/images/lab.webp)

## Run it

You need Node.js 20 or later.

```bash
npm install
npm run dev
```

Open the address it prints. `npm run build` writes a static site to `dist`. `npm run check:lab` and `npm run check:ux` test the flowers, the data and the interface.

## Where things are

| Path | |
| --- | --- |
| `src/data/films.ts` | The hundred films |
| `src/lib/flowerMapping.ts` | Turns a film into the measurements of a flower |
| `src/lib/flowerForms.ts`, `flowerPalettes.ts` | The eight families, and a palette for every film |
| `src/lib/gardenLayout.ts` | Plants the flowers so none of them overlap |
| `src/components/plants/` | Builds the petals, stems, roots and sparks |
| `src/components/lab/` | The Flower Lab |
| `scripts/` | The checks |

Built with React, TypeScript, Three.js and React Three Fiber. Every flower is generated in code, with no 3D models. If a device can't show 3D, the films are still listed in a table.

## About the data

The ratings and impact scores are mine. IMDb vote counts are official figures from 8 September 2026. Languages, IMDb scores and some of the Letterboxd and Metacritic scores were filled in with estimates, so please don't rely on them. None of those estimates affect a flower.

## Licence

The code is [MIT](LICENSE), copyright Kuldeep Singh. **The film posters and IMDb data are not covered by it.**

- Posters belong to their studios and artists, and are shown to identify the films. [Where each one came from](docs/poster-sources.json) is recorded.
- Vote counts are information courtesy of [IMDb](https://www.imdb.com), used with permission for personal, non-commercial use.
- The sound is "Gentle breeze and birds singing" by ezwa, from Wikimedia Commons, in the public domain.

If something here is yours and you'd like it changed or removed, please open an issue.

Made by [Kuldeep Singh](https://kuldes.com).
