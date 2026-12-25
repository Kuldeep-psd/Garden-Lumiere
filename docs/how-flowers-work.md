# How a film becomes a flower

The code is in [`src/lib/flowerMapping.ts`](../src/lib/flowerMapping.ts). The garden and the Flower Lab use the same functions, so a flower looks identical in both.

## Family

The main genre alone picks the family.

| Family | Genres |
| --- | --- |
| Bloom | Drama, Biography, History |
| Orchid | Romance |
| Thorn | Horror, Action |
| Iris | Crime, Thriller, Mystery |
| Star | Science Fiction |
| Bell | Animation, Comedy |
| Lotus | Fantasy |
| Wild | Documentary, Docufiction, Western |

Within a family, each film also gets small, repeatable differences in form, tilt and leaves, so two dramas never look like copies.

## Measurements

| Input | Output |
| --- | --- |
| IMDb votes | Head size: `0.88 × (0.68 + 0.60 × x)`, where `x = clamp((log10(votes) − 3) / log10(2000), 0, 1)` |
| Length | Stem height: `0.85 × (0.6 + 3.4 × (m² / (m² + 120²)) / (440² / (440² + 120²)))`, where `m = clamp(minutes, 40, 480) − 40` |
| My rating | Petal opening: `0.46 + 0.44 × clamp((rating − 1) / 9, 0, 1)` |
| How much it affected me | Thickness, number and visibility of roots, and 54 to 94 gold sparks |

Votes use a logarithmic scale, because the most popular films have thousands of times more than the least. Stem height rises quickly across ordinary film lengths and levels off after that, so one seven-hour film doesn't tower over the rest.

If a film has no vote count, its head gets a neutral size. An estimate is never used.

## Petals

- **Edges** come from the other genres: angular, tapered, curled, scalloped or soft.
- **Veins** come from what the film was adapted from: branching, parallel, panelled, arced, echoed or braided, or none. They are faint until you select a flower.
- **Colours** are chosen by hand, with a main, secondary and highlight colour for each film.

## Planting

Flowers sit in loose drifts around two clearings. The layout moves them apart until their fully open heads no longer touch, and gives the same result every time.
