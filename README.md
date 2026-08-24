# Garden Lumière

Garden Lumière is an interactive WebGL data-art experience: a moonlit cinematic garden where 100 films become procedural plants.

## Setup

```bash
npm install
npm run dev
```

## Controls

- Drag to look around the garden.
- Scroll to move closer to or farther from the garden.
- Click a plant to focus it and reveal root view.
- Use the scrollable movie browser, on-screen previous/next controls, or keyboard arrow keys to move through all 100 films.
- Use the sound button to mute or resume the garden field recording.
- Press `Escape` or the close button to leave focus.

## Architecture

- `src/data/films.ts` contains the 100-film archive using the requested `Film` schema.
- `src/lib/mappings.ts` isolates the data-to-form experiments. Rating drives bloom expression; personal impact drives residue, root glow, and persistence.
- `src/components/plants/FilmPlant.tsx` builds procedural organisms from reusable geometric parts.
- `src/scenes/GardenScene.tsx` composes the terrain, atmosphere, camera, and film plants.
- `src/components/ui/` contains the entry sequence, movie browser, film panel, info overlay, and WebGL fallback.

## Visual Mappings

- Genre suggests morphology: bloom, orchid, bell, lotus, star, iris, thorn, or wildflower forms.
- Personal rating controls openness, scale, clarity, glow, and visual confidence.
- Personal impact controls underground root lines, lingering particles, and environmental residue.
- Public ratings influence refinement and symmetry, not health.
- Accolades appear as understated halos or ornaments.
- International co-productions add hybrid material and grafting traces.

## Data Notes

The pasted sheet is the source for title, year, genre, source material, Letterboxd where provided, key accolade, co-production flag, country, director, runtime, personal rating, and personal impact. Missing display fields are filled with deterministic assumptions: original language, Letterboxd where blank, IMDb rating, IMDb votes, Metacritic where blank, and impact note. External IDs and poster URLs are not fabricated.

## Sound

`public/audio/garden-breeze.ogg` is "Gentle breeze and birds singing" by ezwa, sourced from Wikimedia Commons and released into the public domain.

## Notes For Expansion

The experience ships with 100 films, deterministic meadow planting, direct film-list navigation, a root-view focus interaction, and a non-WebGL archive fallback. The plant generation is modular so new families, exact public metadata, and poster textures can be added without rewriting the scene.
